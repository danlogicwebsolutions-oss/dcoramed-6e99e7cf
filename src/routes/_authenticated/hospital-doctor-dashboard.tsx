import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Stethoscope, Search, Eye, Pill, FlaskConical, Scan, X, ClipboardList, Users, CheckCircle, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({ component: DoctorDashboard });

function cleanChiefComplaint(v: any) {
  const s = String(v || "").trim();
  if (!s) return "";
  if (/NHIS\/HMO Front Desk/i.test(s)) return "";
  return s;
}
function calcAge(p: any) {
  if (p?.age) return Number(p.age);
  if (p?.date_of_birth) {
    const d = new Date(p.date_of_birth);
    if (!isNaN(d.getTime())) return Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000));
  }
  return null;
}
function getPatientHmoDisplay(pat: any) {
  const o = pat || {};
  const name = o.hmo_name || o.hmo_label || o.hmo_provider || o.hmo_company || o.hmo || "Private";
  const id = o.nhis_number || o.nhis_id || o.hmo_id || o.hmo_number || o.hmo_member_id || o.hmo_enrollee_id || o.member_id || o.enrollee_id || o.insurance_id || "";
  const isNhis = String(name).toLowerCase().includes("nhis") || String(o.payment_type || o.payer_type || "").toLowerCase() === "nhis";
  const label = isNhis ? "NHIS" : "HMO";
  return { name, id, label, text: id ? `${name} - ${label} ID: ${id}` : `${name} - ${label} ID: -` };
}
function getTariff(pat: any) {
  const rawHmo = pat?.hmo_name || pat?.hmo_label || pat?.hmo_provider || pat?.hmo_company || pat?.hmo || "";
  const pay = String(pat?.payment_type || pat?.payer_type || "").toLowerCase().trim();
  const hmoName = String(rawHmo).trim();
  const hmoLower = hmoName.toLowerCase();
  let isNhis = false, isHmo = false, isPrivate = false;
  if (pay === "nhis" || pay === "nhia") isNhis = true;
  else if (pay === "hmo" || pay === "insurance") isHmo = true;
  else if (pay === "private" || pay === "cash" || pay === "self") isPrivate = true;
  else if (!pay) {
    if (hmoLower.includes("nhis") || hmoLower.includes("nhia")) isNhis = true;
    else if (hmoName && hmoLower !== "private") isHmo = true;
    else isPrivate = true;
  } else {
    if (pay.includes("nhis")) isNhis = true;
    else if (pay.includes("hmo")) isHmo = true;
    else isPrivate = true;
  }
  const hmo = isNhis ? "NHIS" : hmoName;
  const displayType = isNhis ? "NHIS" : isHmo ? (hmo || "HMO") : "Private";
  const payerType = isNhis ? "nhis" : isHmo ? "hmo" : "private";
  return { hmo, isPrivate, isNhis, isHmo, payerType, displayType };
}

function DoctorDashboard() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital ? ctx.hospital.id : null;
  const myStaffId = (ctx as any).staffId || null;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState("queue");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingRx, setSavingRx] = useState(false);
  const [icdSearch, setIcdSearch] = useState("");
  const [icdResults, setIcdResults] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [drugSearch, setDrugSearch] = useState("");
  const [drugResults, setDrugResults] = useState<any[]>([]);
  const [prescriptionRows, setPrescriptionRows] = useState<any[]>([]);
  const [labSearch, setLabSearch] = useState("");
  const [labResults, setLabResults] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [scanSearch, setScanSearch] = useState("");
  const [scanResults, setScanResults] = useState<any[]>([]);
  const [scans, setScans] = useState<any[]>([]);
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [historyText, setHistoryText] = useState("");
  const [examText, setExamText] = useState("");
  const [planText, setPlanText] = useState("");
  const [addDiagText, setAddDiagText] = useState("");
  const [sentRxList, setSentRxList] = useState<any[]>([]);
  const [sentDiagList, setSentDiagList] = useState<any[]>([]);
  const [seenTodayList, setSeenTodayList] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState({ queue: 0, todaySeen: 0, diagnoses: 0 });

  const load = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      // FIX: Include reception / triage / waiting stages. Payment must never hide a patient from doctor.
      const enc = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).in("stage", ["doctor", "reception", "front_desk", "registration", "triage", "nurse", "vitals", "waiting_vitals", "waiting_doctor", "waiting_payment", "pending_payment"]).neq("status", "completed").order("created_at", { ascending: true }).limit(100);
      let enriched: any[] = [];
      if (enc.data?.length) {
        const pIds = [...new Set(enc.data.map((e: any) => e.hospital_patient_id).filter(Boolean))];
        const pr = await supabase.from("hospital_patients").select("*").in("id", pIds);
        const byP = new Map((pr.data || []).map((p: any) => [p.id, p]));
        enriched = enc.data.map((e: any) => ({
          ...e,
          patient: byP.get(e.hospital_patient_id),
          is_stuck_at_reception: e.stage !== "doctor",
          original_stage: e.stage,
        }));
      }
      setQueue(enriched);

      // Review queue
      try {
        const rev = await supabase.from("hospital_encounters").select("id, hospital_patient_id, stage, status, chief_complaint, created_at").eq("hospital_id", hospitalId).or("stage.eq.review,status.eq.waiting_for_review,status.eq.awaiting_lab_result,status.eq.awaiting_scan_result").order("created_at", { ascending: false }).limit(100);
        if (rev.data?.length) {
          const pIds = [...new Set(rev.data.map((e: any) => e.hospital_patient_id).filter(Boolean))];
          const rp = await supabase.from("hospital_patients").select("*").in("id", pIds);
          const byP = new Map((rp.data || []).map((p: any) => [p.id, p]));
          setReviewQueue(rev.data.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id) })));
        } else setReviewQueue([]);
      } catch { setReviewQueue([]); }

      // Seen today + counts
      try {
        const sEnc = await supabase.from("hospital_encounters").select("id, hospital_patient_id, chief_complaint, closed_at").eq("hospital_id", hospitalId).eq("status", "completed").gte("closed_at", today + "T00:00:00").lte("closed_at", today + "T23:59:59").order("closed_at", { ascending: false }).limit(50);
        if (sEnc.data?.length) {
          const pIds = [...new Set(sEnc.data.map((e: any) => e.hospital_patient_id))];
          const pp = await supabase.from("hospital_patients").select("id, full_name, mrn, patient_code, phone").in("id", pIds);
          const byP = new Map((pp.data || []).map((p: any) => [p.id, p]));
          setSeenTodayList(sEnc.data.map((e: any) => ({ encounter_id: e.id, patient_id: e.hospital_patient_id, name: (byP.get(e.hospital_patient_id) as any)?.full_name || "Patient", mrn: (byP.get(e.hospital_patient_id) as any)?.mrn || "", closed_at: e.closed_at, chief_complaint: cleanChiefComplaint(e.chief_complaint) })));
        } else setSeenTodayList([]);
        const dC = await supabase.from("hospital_diagnoses").select("id", { count: "exact" }).eq("hospital_id", hospitalId).gte("created_at", today + "T00:00:00");
        setAnalytics({ queue: enriched.length, todaySeen: sEnc.data?.length || 0, diagnoses: dC.count || 0 });
      } catch {}
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  const loadSentItems = useCallback(async (eid: string) => {
    if (!eid) { setSentRxList([]); setSentDiagList([]); return; }
    try {
      const rx = await supabase.from("hospital_prescriptions").select("*").eq("encounter_id", eid).order("created_at", { ascending: false });
      setSentRxList(rx.data || []);
      const dg = await supabase.from("hospital_diagnostic_orders").select("*").eq("encounter_id", eid).order("created_at", { ascending: false });
      setSentDiagList(dg.data || []);
    } catch {}
  }, []);

  const resetConsult = (item: any) => {
    setSelected(item); setView("consult");
    setPrescriptionRows([]); setLabs([]); setScans([]); setDiagnoses([]);
    setNote(""); setChiefComplaint(cleanChiefComplaint(item.chief_complaint));
    setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText("");
    setSentRxList([]); setSentDiagList([]);
  };

  // FIX: OPEN = patient leaves reception. No payment check here.
  const handleOpenPatient = async (item: any) => {
    if (item?.id) {
      try {
        await supabase.from("hospital_encounters").update({ stage: "doctor", status: "in_progress", assigned_doctor_staff_id: myStaffId || item.assigned_doctor_staff_id || null }).eq("id", item.id);
        item = { ...item, stage: "doctor", status: "in_progress", assigned_doctor_staff_id: myStaffId || item.assigned_doctor_staff_id || null, is_stuck_at_reception: false };
        if (item.original_stage && item.original_stage !== "doctor") toast.success("Opened from Reception - payment check bypassed");
      } catch {}
    }
    resetConsult(item);
    if (item?.id) await loadSentItems(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenReview = async (item: any) => {
    setSelected(item); setView("reviewDetail");
    if (item?.id) await loadSentItems(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToQueue = () => { setSelected(null); setView("queue"); load(); };

  const tariffSearch = async (kind: string, q: string) => {
    if (!selected || !hospitalId) return [];
    const pat = selected.patient || {};
    const tf = getTariff(pat);
    const term = String(q || "").trim();
    if (!tf.isPrivate && tf.hmo) {
      try {
        const d = await supabase.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).ilike("hmo", `%${tf.hmo}%`).ilike("name", `%${term}%`).order("name").limit(60);
        if (d.data?.length) return d.data.map((x: any) => ({ name: x.name, code: x.code, category: x.category || "", price: Number(x.price || 0), source: `${x.hmo || tf.hmo} tariff`, hmo: x.hmo || tf.hmo }));
      } catch {}
      return [];
    }
    try {
      if (kind === "drug") {
        const dd = await supabase.from("hospital_drugs").select("name,code,strength,unit_price_kobo").eq("hospital_id", hospitalId).eq("is_active", true).ilike("name", `%${term}%`).order("name").limit(60);
        return (dd.data || []).map((d: any) => ({ name: [d.name, d.strength].filter(Boolean).join(" "), code: d.code || "", price: Math.round((d.unit_price_kobo || 0) / 100), source: "Hospital tariff" }));
      }
      const catMap: any = { lab: "LAB", scan: "IMAGING", procedure: "PROCEDURE" };
      const cc = await supabase.from("hospital_catalog_items").select("custom_name,custom_code,price,master_medical_items(name,code)").eq("hospital_id", hospitalId).eq("category", catMap[kind]).eq("is_active", true).limit(500);
      return (cc.data || []).map((d: any) => ({ name: d.custom_name || d.master_medical_items?.name || "", code: d.custom_code || d.master_medical_items?.code || "", price: Number(d.price || 0), source: "Hospital tariff" })).filter((d: any) => d.name && (!term || d.name.toLowerCase().includes(term.toLowerCase())));
    } catch { return []; }
  };

  const searchICD = async (q: string) => {
    setIcdSearch(q);
    if (q.length < 1) return;
    try {
      const res = await supabase.functions.invoke("【entity-who¦canonical_name=WHO】-icd-search", { body: { query: q, limit: 30 } });
      const data = res.data;
      if (data?.results?.length) {
        const mapped = data.results.map((d: any) => ({ code: d.code || String(d.id || "").split("/").pop(), description: String(d.title || d.description || "").replace(/<[^>]*>/g, ""), source: "【entity-WHO¦canonical_name=WHO】 ICD-10" })).filter((r: any) => r.code);
        const uniq = new Map(); mapped.forEach((r: any) => { if (!uniq.has(r.code)) uniq.set(r.code, r); });
        setIcdResults(Array.from(uniq.values()).slice(0, 30));
      } else setIcdResults([]);
    } catch { toast.error("【entity-WHO¦canonical_name=WHO】 ICD API failed"); setIcdResults([]); }
  };

  const currentDiagText = () => {
    const d = diagnoses.map((x: any) => ((x.code ? x.code + " " : "") + (x.description || ""))).join(", ");
    return ((d + (addDiagText ? " | " + addDiagText : "")).trim());
  };

  const isDiagAlreadySent = (name: string) => {
    const n = String(name || "").trim().toLowerCase(); if (!n) return false;
    return sentDiagList.some((o: any) => (Array.isArray(o.tests) ? o.tests : []).some((t: any) => String(t).trim().toLowerCase() === n) || String(o.test_name || "").trim().toLowerCase() === n || String(o.scan_type || "").trim().toLowerCase() === n);
  };
  const isRxAlreadySent = (drug: string) => {
    const n = String(drug || "").trim().toLowerCase(); if (!n) return false;
    return sentRxList.some((r: any) => String(r.medication || "").trim().toLowerCase() === n);
  };

  const addPrescriptionRow = (drug: any) => {
    if (isRxAlreadySent(drug.name)) { toast.error(drug.name + " already sent"); return; }
    const tmp: any = { id: Math.random().toString(36).slice(2), drug_code: drug.code || "", drug_description: drug.name, price: drug.price, source: drug.source, qty_once: "1", time_freq: "BD", presc_period: "5", total_qty: "10", remarks: "", route: "oral" };
    setPrescriptionRows([...prescriptionRows, tmp]);
    setDrugSearch(""); setDrugResults([]);
  };

  const sendPrescriptionsToPharmacy = async () => {
    if (!prescriptionRows.length) { toast.error("Add drugs first"); return; }
    const toSend = prescriptionRows.filter((r: any) => !isRxAlreadySent(r.drug_description));
    if (!toSend.length) { toast.error("All already sent"); setPrescriptionRows([]); return; }
    setSavingRx(true);
    try {
      const tf = getTariff(selected?.patient || {});
      const authData = await supabase.auth.getUser();
      const payerType = tf.isNhis ? "nhis" : tf.isPrivate ? "private" : "hmo";
      const diag = currentDiagText();
      const bulk = toSend.map((r: any) => {
        const unitKobo = Math.round((Number(r.price) || 0) * 100);
        const qty = Number(r.total_qty) || 1;
        const due = tf.isNhis ? Math.round(unitKobo * qty * 0.1) : tf.isPrivate ? unitKobo * qty : 0;
        return { encounter_id: selected.id, hospital_id: hospitalId, hospital_patient_id: selected.patient?.id || null, prescribed_by: authData.data?.user?.id || null, medication: r.drug_description, dosage: r.qty_once, frequency: r.time_freq, duration: r.presc_period + " days", quantity: qty, route: r.route || "oral", instructions: r.remarks || null, unit_price_kobo: unitKobo, payer_type: payerType, copay_percent: tf.isNhis ? 10 : 0, amount_due_kobo: due, amount_paid_kobo: 0, status: "pending_vetting", release_status: "awaiting_vetting", diagnosis: diag, diagnosis_name: diag };
      });
      const ins = await supabase.from("hospital_prescriptions").insert(bulk).select("*");
      if (ins.error) throw ins.error;
      if (ins.data?.length) setSentRxList((p) => [...ins.data, ...p]);
      await supabase.from("hospital_encounters").update({ stage: "pharmacy" }).eq("id", selected.id).eq("hospital_id", hospitalId);
      toast.success(toSend.length + " drugs sent to Pharmacy");
      setPrescriptionRows([]); setDrugSearch(""); setDrugResults([]);
    } catch (e: any) { toast.error(e.message); }
    finally { setSavingRx(false); }
  };

  const sendDiagnostics = async (kind: string, items: any[]) => {
    if (!selected || !items.length) return false;
    const seen = new Set(); const deduped = items.filter((i: any) => { const k = String(i.name || "").trim().toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true; });
    const fresh = deduped.filter((i: any) => !isDiagAlreadySent(i.name));
    if (!fresh.length) { toast.error("Already sent - cannot send twice"); return false; }
    const authData = await supabase.auth.getUser();
    const tf = getTariff(selected?.patient || {});
    const totalKobo = Math.round(fresh.reduce((s: number, i: any) => s + (Number(i.price) || 0), 0) * 100);
    const ins = await supabase.from("hospital_diagnostic_orders").insert({ hospital_id: hospitalId, encounter_id: selected.id, order_kind: kind, tests: fresh.map((i: any) => i.name), status: "requested", ordered_by: authData.data?.user?.id || null, price_kobo: totalKobo, payer_type: tf.isNhis ? "nhis" : tf.isPrivate ? "private" : "hmo", release_status: tf.isPrivate ? "awaiting_payment" : "awaiting_vetting", diagnosis: currentDiagText() }).select("*");
    if (ins.error) throw ins.error;
    if (ins.data) setSentDiagList((p) => [ins.data, ...p]);
    return true;
  };

  const finishConsultation = async () => {
    if (!selected) return;
    // Finish must NOT auto-send orders. If anything unsent, stop.
    const unsentRx = prescriptionRows.filter((r: any) => !isRxAlreadySent(r.drug_description));
    const unsentLabs = [...labs, ...scans].filter((i: any) => !isDiagAlreadySent(i.name));
    if (unsentRx.length || unsentLabs.length) { toast.error(`You have ${unsentRx.length} unsent drug(s) ${unsentLabs.length} unsent test(s) - Press SEND first or remove them. Finish will NOT auto-send.`); return; }
    if (!diagnoses.length && !note.trim() && !chiefComplaint.trim()) { toast.error("Add diagnosis or notes"); return; }
    setSaving(true);
    try {
      const patient = selected.patient;
      const diagText = diagnoses.map((d: any) => d.code + " " + d.description).join(", ") + (addDiagText ? " | Add: " + addDiagText : "");
      const authData = await supabase.auth.getUser();
      const noteRes = await supabase.from("hospital_clinical_notes").insert({ encounter_id: selected.id, hospital_id: hospitalId, author_user_id: authData.data?.user?.id || null, presenting_complaint: cleanChiefComplaint(chiefComplaint) || cleanChiefComplaint(selected.chief_complaint) || null, history: historyText || null, examination_findings: examText || null, assessment: note || null, diagnosis: diagText || null, plan: planText || null, diagnoses: diagnoses, finalized_at: new Date().toISOString() });
      if (noteRes.error) throw noteRes.error;
      if (diagnoses.length) {
        const age = calcAge(patient); const gender = patient?.gender || patient?.sex || "unknown";
        const ex = await supabase.from("hospital_diagnoses").select("icd10_code,diagnosis_name").eq("encounter_id", selected.id);
        const existing = new Set((ex.data || []).map((d: any) => (d.icd10_code || "") + "|" + (d.diagnosis_name || "")));
        const newRows = diagnoses.filter((d: any) => !existing.has((d.code || "") + "|" + (d.description || ""))).map((d: any) => ({ hospital_id: hospitalId, hospital_patient_id: patient?.id || null, encounter_id: selected.id, diagnosis_name: d.description, description: d.description, icd10_code: d.code, severity: "Moderate", notes: addDiagText || null, patient_age: age, patient_gender: String(gender).toLowerCase(), age_group: age != null && age < 18 ? "child" : "adult", gender_group: String(gender).toLowerCase().startsWith("f") ? "female" : String(gender).toLowerCase().startsWith("m") ? "male" : "unknown", diagnosed_by: authData.data?.user?.id || null }));
        if (newRows.length) { const dx = await supabase.from("hospital_diagnoses").insert(newRows); if (dx.error) toast.error("Note saved but diagnosis failed: " + dx.error.message); }
      }
      const encErr = await supabase.from("hospital_encounters").update({ stage: "completed", status: "completed", closed_at: new Date().toISOString(), assigned_doctor_staff_id: myStaffId || selected.assigned_doctor_staff_id || null }).eq("id", selected.id).eq("hospital_id", hospitalId);
      if (encErr.error) throw encErr.error;
      toast.success("Consultation completed - moved to Patient Seen Today");
      setSelected(null); setView("queue"); setPrescriptionRows([]); setLabs([]); setScans([]); setDiagnoses([]); setNote(""); setChiefComplaint(""); setHistoryText(""); setExamText(""); setAddDiagText(""); setPlanText(""); setSentRxList([]); setSentDiagList([]);
      await load();
    } catch (e: any) { toast.error(e.message || "Failed"); }
    finally { setSaving(false); }
  };

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "doctor"]}><div className="flex min-h- items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div></HospitalPortalShell>);

  const filteredQueue = queue.filter((q: any) => String(q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredReview = reviewQueue.filter((q: any) => String(q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const pat = selected ? (selected.patient || {}) : {};
  const patAge = calcAge(pat);
  const patHmoInfo = getPatientHmoDisplay(pat);
  const patMRN = pat.mrn || pat.patient_code || pat.file_number || (pat.id ? String(pat.id).slice(0, 8) : "");
  const patPhone = pat.phone || pat.phone_number || "";
  const patGender = pat.gender || pat.sex || "";
  const patHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || "Private";
  const patHeader = selected ? `${pat.full_name || "Patient"} - ${patHmo}` : "";

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" description="Clinical consultations and patient care" allowed={["hospital_admin", "hospital_it", "doctor", "hospital_doctor"]}>
      <div className="min-h- bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 p-2 sm:p-3 rounded-">
        <div className="bg-white/90 rounded- shadow-xl border border-blue-100"><div className="p-4 lg:p-5 space-y-5">
          {view !== "consult" && view !== "reviewDetail" ? (
            <div className="rounded- bg-[#0056D2] p-5 text-white shadow-xl">
              <div className="flex justify-between gap-3"><div><p className="text-blue-100 text- font-black uppercase">Doctor Analytics</p><h1 className="text- font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300" /> Doctor Dashboard</h1></div><Button onClick={load} size="sm" className="rounded-full bg-white text-[#0056D2] font-black h-9 text-xs">Refresh</Button></div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-5">
                <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 border border-white/20 p-4 cursor-pointer"><p className="text- font-bold uppercase flex justify-between">Live Queue <Users className="w-4 h-4 text-yellow-300" /></p><p className="text- font-black">{analytics.queue}</p><p className="text-">Walk-in + Reception (payment never blocks)</p></div>
                <div onClick={() => { setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 border p-4 cursor-pointer"><p className="text- font-bold uppercase">Waiting Review <Eye className="w-4 h-4" /></p><p className="text- font-black">{reviewQueue.length}</p></div>
                <div onClick={() => navigate({ to: "/hospital-doctor-seen-today" as never })} className="rounded-2xl bg-white/10 border p-4 cursor-pointer"><p className="text- font-bold uppercase">Today Seen - Click to open →</p><p className="text- font-black">{analytics.todaySeen}</p></div>
              </div>
              {seenTodayList.length > 0 ? (<div className="mt-3 bg-white text-slate-800 rounded-xl px-3 py-2 text- font-bold">Seen Today: {seenTodayList.slice(0, 5).map((s: any) => s.name).join(", ")}{seenTodayList.length > 5 ? ` +${seenTodayList.length - 5} more` : ""}</div>) : null}
            </div>
          ) : null}

          {view === "queue" && !selected ? (
            <>
              <Card className="rounded- border-slate-200 shadow-xl"><CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black">Live Queue - Walk-in + Reception ({filteredQueue.length})</CardTitle><div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs" /></div></CardHeader>
                <CardContent className="p-0 max-h- overflow-auto">{filteredQueue.length === 0 ? (<div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No patients in queue</p></div>) : (<div className="divide-y">{filteredQueue.map((item: any) => {
                  const name = item.patient?.full_name || "Patient"; const hmo = item.patient?.hmo_name || "Private"; const stuck = item.is_stuck_at_reception;
                  return (<div key={item.id} className="p-4 flex justify-between items-center"><div className="flex gap-3 items-center"><div className="h-10 w-10 rounded-xl bg-[#00A69C] text-white grid place-items-center font-bold text-xs">{String(name).charAt(0)}</div><div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-">WALK-IN - {hmo} - {getPatientHmoDisplay(item.patient).label} ID: {getPatientHmoDisplay(item.patient).id || "-"}</Badge>{stuck ? <Badge className="bg-red-600 text-white text- ml-1">AT RECEPTION - OPEN ANYWAY</Badge> : null}</p><p className="text- text-slate-500">{cleanChiefComplaint(item.chief_complaint) || "Consult"} {stuck ? `- Stage: ${item.original_stage} - Payment pending, doctor can still open` : ""}</p></div></div><Button size="sm" className={`rounded-full text-white text-xs font-black h-9 px-5 ${stuck ? "bg-red-600" : "bg-[#00A69C]"}`} onClick={() => handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5" /> {stuck ? "OPEN ANYWAY" : "OPEN"}</Button></div>);
                })}</div>)}</CardContent></Card>

              <Card className="rounded- border-amber-200 shadow-xl"><CardHeader className="bg-amber-50 border-b py-3"><CardTitle className="text-sm font-black">Patient Seen Today ({seenTodayList.length})</CardTitle></CardHeader><CardContent className="p-0 max-h- overflow-auto">{seenTodayList.length === 0 ? <p className="p-4 text- text-slate-500">No patient seen yet today.</p> : <div className="divide-y">{seenTodayList.map((s: any) => (<div key={s.encounter_id} className="p-3 flex justify-between text-"><span><b>{s.name}</b> - {s.mrn} - {cleanChiefComplaint(s.chief_complaint)}</span><span className="text-slate-500">{s.closed_at ? new Date(s.closed_at).toLocaleTimeString() : ""}</span></div>))}</div>}</CardContent></Card>
            </>
          ) : null}

          {view === "review" && !selected ? (
            <Card className="rounded- border-amber-200 shadow-xl"><CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3"><CardTitle className="text-sm font-black">Waiting for Review ({filteredReview.length})</CardTitle><Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={() => setView("queue")}>Back to Queue</Button></CardHeader><CardContent className="p-0 max-h- overflow-auto">{filteredReview.length === 0 ? <p className="p-10 text-center text-sm text-slate-500 font-bold">No patients waiting for review</p> : <div className="divide-y">{filteredReview.map((item: any) => { const name = item.patient?.full_name || "Patient"; return (<div key={item.id} className="p-4 flex justify-between items-center"><div><p className="text-sm font-black">{name}</p><p className="text- text-slate-500">{cleanChiefComplaint(item.chief_complaint) || "Review"}</p></div><Button size="sm" className="rounded-full bg-amber-600 text-white text-xs font-black h-9 px-5" onClick={() => handleOpenReview(item)}>OPEN REVIEW</Button></div>); })}</div>}</CardContent></Card>
          ) : null}

          {(view === "consult" || view === "reviewDetail") && selected ? (
            <Card className="rounded- border-blue-200 shadow-2xl bg-white border-2 overflow-hidden"><CardHeader className="bg-blue-50 border-b py-3 flex flex-row justify-between"><div className="flex gap-3 items-center"><Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold" onClick={handleBackToQueue}>Go Back</Button><div className="h-14 w-14 rounded-2xl bg-blue-600 text-white grid place-items-center font-black text-lg">{String(pat.full_name || "").charAt(0)}</div><div><CardTitle className="text- font-black">{patHeader}</CardTitle><p className="text- text-slate-600">MRN: {patMRN} - Age: {patAge ?? "-"} - Gender: {patGender || "-"} - Phone: {patPhone || "-"} - HMO: {patHmo} - {patHmoInfo.label} ID: {patHmoInfo.id || "-"}</p><p className="text- text-slate-600">Complaint: {cleanChiefComplaint(chiefComplaint) || cleanChiefComplaint(selected.chief_complaint) || "General"}</p></div></div><Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4" /></Button></CardHeader>
              <CardContent className="p-0">
                {(sentRxList.length > 0 || sentDiagList.length > 0) ? (<div className="mx-4 mt-4 p-3 rounded-2xl border-2 border-amber-300 bg-amber-50"><p className="font-black text- text-amber-900">SENT - Saved as SENT ({sentRxList.length + sentDiagList.length})</p><div className="mt-2 space-y-1.5">{sentRxList.map((r: any) => (<div key={r.id} className="bg-white rounded-lg border p-2 flex justify-between text-"><span><b>{r.medication}</b> - {r.dosage} {r.frequency}</span><Badge className="bg-amber-500 text-white">{String(r.status || "SENT").toUpperCase()}</Badge></div>))}{sentDiagList.map((d: any) => (<div key={d.id} className="bg-white rounded-lg border p-2 flex justify-between text-"><span><b>{(d.tests || []).join(", ") || d.test_name || d.scan_type || d.order_kind}</b> - {d.order_kind}</span><Badge className="bg-sky-600 text-white">{String(d.status || "SENT").toUpperCase()}</Badge></div>))}</div></div>) : null}

                <div className="p-4 space-y-2 border-b bg-blue-50/30"><Label className="text- font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Diagnosis - WHO ICD-10</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={icdSearch} onChange={(e) => searchICD(e.target.value)} placeholder="Search WHO ICD-10 - e.g. Typhoid A01.0, Malaria B54" className="pl-10 h-10 text-sm rounded-xl bg-white border-blue-200 border-2" /></div>{icdResults.length > 0 ? (<div className="border-2 border-blue-200 rounded-xl max-h- overflow-auto bg-white shadow-xl text-sm">{icdResults.map((icd: any) => (<div key={icd.code} className="p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!diagnoses.find((d: any) => d.code === icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span><b className="text-[#0056D2]">{icd.code}</b> {icd.description}</span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>) : null}<div className="flex flex-wrap gap-2 pt-1">{diagnoses.map((d: any, i: number) => (<Badge key={i} className="bg-[#0056D2] text-white text- gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full" onClick={() => setDiagnoses(diagnoses.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></Button></Badge>))}</div></div>

                <div className="p-4 space-y-4">
                  <div><Label className="text- font-bold uppercase">Chief Complaint</Label><Textarea value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="e.g. Fever, headache..." className="min-h- text- mt-1 bg-slate-50 rounded-xl" /></div>
                  <div className="grid md:grid-cols-3 gap-3">
                    <div><Label className="text- font-black uppercase">History</Label><Textarea value={historyText} onChange={(e) => setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies..." className="min-h- text- mt-2 bg-white rounded-lg" /></div>
                    <div><Label className="text- font-black uppercase">Examination</Label><Textarea value={examText} onChange={(e) => setExamText(e.target.value)} placeholder="O/E: Chest clear..." className="min-h- text- mt-2 bg-slate-50 rounded-lg" /></div>
                    <div><Label className="text- font-black uppercase">Additional Diagnosis / Plan</Label><Textarea value={addDiagText} onChange={(e) => setAddDiagText(e.target.value)} placeholder="Additional impression..." className="min-h- text- mt-2 bg-white rounded-lg" /><Textarea value={planText} onChange={(e) => setPlanText(e.target.value)} placeholder="Plan..." className="min-h- text- mt-2 bg-white rounded-lg" /></div>
                  </div>
                </div>

                <div className="p-4 border-t space-y-3"><Label className="text- font-black flex items-center gap-2"><Pill className="w-4 h-4 text-[#0056D2]" /> Prescriptions - {getTariff(pat).displayType} tariff</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={drugSearch} onChange={async (e) => { setDrugSearch(e.target.value); setDrugResults(await tariffSearch("drug", e.target.value)); }} placeholder={`Search drug - ${getTariff(pat).displayType} tariff`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>{drugResults.length > 0 ? (<div className="border rounded-xl max-h- overflow-auto bg-white shadow text-sm">{drugResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => addPrescriptionRow(d)}><span><b>{d.name}</b> <span className="text- text-slate-400">{d.code} - {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>) : null}
                  {prescriptionRows.length > 0 ? (<div className="rounded-xl border overflow-hidden"><table className="w-full text-"><thead className="bg-slate-50"><tr><th className="text-left p-2">Drug</th><th className="text-left p-2">Qty Once</th><th className="text-left p-2">Freq</th><th className="text-left p-2">Days</th><th className="text-left p-2">Total</th><th></th></tr></thead><tbody>{prescriptionRows.map((row: any) => (<tr key={row.id} className="border-t"><td className="p-2 font-bold">{row.drug_description}</td><td className="p-2"><Input value={row.qty_once} onChange={(e) => setPrescriptionRows(prescriptionRows.map((r: any) => r.id === row.id ? { ...r, qty_once: e.target.value } : r))} className="h-8 w-" /></td><td className="p-2"><Input value={row.time_freq} onChange={(e) => setPrescriptionRows(prescriptionRows.map((r: any) => r.id === row.id ? { ...r, time_freq: e.target.value } : r))} className="h-8 w-" /></td><td className="p-2"><Input value={row.presc_period} onChange={(e) => setPrescriptionRows(prescriptionRows.map((r: any) => r.id === row.id ? { ...r, presc_period: e.target.value } : r))} className="h-8 w-" /></td><td className="p-2"><Input value={row.total_qty} onChange={(e) => setPrescriptionRows(prescriptionRows.map((r: any) => r.id === row.id ? { ...r, total_qty: e.target.value } : r))} className="h-8 w- font-black" /></td><td className="p-2"><Button size="icon" variant="ghost" className="h-7 w-7 text-red-500" onClick={() => setPrescriptionRows(prescriptionRows.filter((r: any) => r.id !== row.id))}><Trash2 className="w-3.5 h-3.5" /></Button></td></tr>))}</tbody></table></div>) : null}
                  <Button className="w-full rounded-full bg-[#0056D2] h-10 text-xs font-black text-white" disabled={savingRx || !prescriptionRows.length} onClick={sendPrescriptionsToPharmacy}>{savingRx ? "Sending..." : `Send ${prescriptionRows.length} Drug(s) to Pharmacy`}</Button></div>

                <div className="p-4 border-t space-y-3"><Label className="text- font-black flex items-center gap-2"><FlaskConical className="w-4 h-4 text-[#0056D2]" /> Lab Tests - {getTariff(pat).displayType}</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={labSearch} onChange={async (e) => { setLabSearch(e.target.value); setLabResults(await tariffSearch("lab", e.target.value)); }} placeholder="Search lab test..." className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>{labResults.length > 0 ? (<div className="border rounded-xl max-h- overflow-auto bg-white shadow text-sm">{labResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (isDiagAlreadySent(d.name)) { toast.error(d.name + " already sent"); return; } setLabs([...labs, d]); setLabSearch(""); setLabResults([]); }}><span><b>{d.name}</b> <span className="text- text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>) : null}<div className="flex flex-wrap gap-2">{labs.map((l: any, i: number) => (<Badge key={i} className="bg-blue-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setLabs(labs.filter((_, idx) => idx !== i))} /></Badge>))}</div>{labs.length > 0 ? (<Button size="sm" className="rounded-full bg-blue-600 h-9 text-xs font-black text-white" onClick={async () => { await sendDiagnostics("lab", labs); setLabs([]); toast.success("Lab sent"); }}>{`Send ${labs.length} Lab Test(s)`}</Button>) : null}</div>

                <div className="p-4 border-t space-y-3"><Label className="text- font-black flex items-center gap-2"><Scan className="w-4 h-4 text-[#0056D2]" /> Scans / Radiology - {getTariff(pat).displayType}</Label><div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={scanSearch} onChange={async (e) => { setScanSearch(e.target.value); setScanResults(await tariffSearch("scan", e.target.value)); }} placeholder="Search scan..." className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>{scanResults.length > 0 ? (<div className="border rounded-xl max-h- overflow-auto bg-white shadow text-sm">{scanResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (isDiagAlreadySent(d.name)) { toast.error(d.name + " already sent"); return; } setScans([...scans, d]); setScanSearch(""); setScanResults([]); }}><span><b>{d.name}</b> <span className="text- text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>) : null}<div className="flex flex-wrap gap-2">{scans.map((l: any, i: number) => (<Badge key={i} className="bg-teal-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setScans(scans.filter((_, idx) => idx !== i))} /></Badge>))}</div>{scans.length > 0 ? (<Button size="sm" className="rounded-full bg-teal-600 h-9 text-xs font-black text-white" onClick={async () => { await sendDiagnostics("scan", scans); setScans([]); toast.success("Scan sent"); }}>{`Send ${scans.length} Scan(s)`}</Button>) : null}</div>

                <div className="p-4 border-t space-y-2"><Label className="text- font-black">Clinical Notes</Label><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write clinical notes for this visit..." className="min-h- text- bg-slate-50 rounded-xl" /></div>
                <div className="p-4 border-t bg-slate-50 flex justify-end"><button onClick={finishConsultation} disabled={saving} className="rounded-full h-11 px-6 bg-gradient-to-r from-blue-600 via-[#0056D2] to-cyan-500 text-white font-black text-sm shadow-lg disabled:opacity-50 cursor-pointer flex items-center justify-center">Finish Consultation</button></div>
              </CardContent></Card>
          ) : null}
        </div></div>
      </div>
    </HospitalPortalShell>
  );
}
