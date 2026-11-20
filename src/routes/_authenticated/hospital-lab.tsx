// @ts-nocheck
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HospitalLabResults } from "@/components/lab/hospital-lab-results";
import { labReportError } from "@/lib/hospital-lab-report";
import { toast } from "sonner";
import { CheckCircle2, Clock, ExternalLink, FileCheck, FlaskConical, Loader2, Pencil, Search, Send, TestTube2, TrendingUp, Printer, History, CalendarDays, ChevronLeft, ChevronRight, User, Building2 } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";
export const Route = createFileRoute("/_authenticated/hospital-lab")({
  head: () => ({ meta: [
    { title: "Hospital Laboratory & Pathology — D-Coramed" },
    { name: "description", content: "Hospital diagnostic worklist with structured laboratory results, reference metrics and pathologist interpretation." },
    { property: "og:title", content: "Hospital Laboratory & Pathology — D-Coramed" },
    { property: "og:description", content: "Hospital diagnostic worklist with structured laboratory results, reference metrics and pathologist interpretation." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: HospitalLab,
});
type LabOrder = {
  id: string; hospital_id: string; hospital_patient_id: string; encounter_id: string | null; order_kind: string; tests: string[]; test_name?: string; status: string; release_status?: string | null; nhis_vetting_status?: string | null; payer_type?: string | null; hmo_approval_status?: string | null; payment_status?: string | null; requires_approval?: boolean | null; clinical_notes: string | null; results: string | null; result_image_url: string | null; created_at: string; handled_by?: string | null; result_uploaded_at?: string | null;
  patient?: { full_name: string; mrn: string; gender?: string | null; date_of_birth: string | null; phone: string | null };
};
type SendRecord = { id: string; order_id: string; test_name: string; sent_by_name: string; sent_by_role: string; sent_at: string; remarks?: string };
const PARAMETER_SECTION = "TEST PARAMETER VALUES & METRICS";
const REMARKS_SECTION = "PATHOLOGIST REMARKS & CLINICAL INTERPRETATION";
const BLUE = "#0056D2";
const TEAL = "#00A69C";
function reportSections(report: string | null) {
  if (!report) return { parameters: "", remarks: "" };
  const remarksIndex = report.indexOf(REMARKS_SECTION);
  if (remarksIndex >= 0) {
    const beforeRemarks = report.slice(0, remarksIndex);
    const parameterIndex = beforeRemarks.indexOf(PARAMETER_SECTION);
    const parameters = parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + PARAMETER_SECTION.length).trim() : beforeRemarks.trim();
    return { parameters, remarks: report.slice(remarksIndex + REMARKS_SECTION.length).trim() };
  }
  const legacyParameters = "PARAMETER VALUES:";
  const legacyRemarks = "PATHOLOGIST REMARKS / INTERPRETATION:";
  const legacyRemarksIndex = report.indexOf(legacyRemarks);
  if (legacyRemarksIndex >= 0) {
    const beforeRemarks = report.slice(0, legacyRemarksIndex);
    const parameterIndex = beforeRemarks.indexOf(legacyParameters);
    return { parameters: (parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + legacyParameters.length) : beforeRemarks).trim(), remarks: report.slice(legacyRemarksIndex + legacyRemarks.length).trim() };
  }
  return { parameters: report.trim(), remarks: "" };
}
function initials(n?: string | null) { return (n ?? "L").split(new RegExp("\\s+", "g")).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join(""); }
function fmtDateTime(s?: string | null) { if (!s) return "—"; try { return new Date(s).toLocaleString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return "—"; } }
function fmtDateOnly(s?: string | null) { if (!s) return "—"; try { return new Date(s).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }); } catch { return "—"; } }
function HospitalLab() {
  const ctx = useHospital();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalAny: any = (ctx as any)?.hospital || {};
  const hospitalName = hospitalAny?.name || hospitalAny?.hospital_name || "VICAR SPECIALIST HOSPITAL";
  const hospitalAddress = hospitalAny?.address || hospitalAny?.hospital_address || "Agbor, Delta State, Nigeria";
  const hospitalPhone = hospitalAny?.phone || hospitalAny?.hospital_phone || hospitalAny?.phone_number || "";
  const hospitalEmail = hospitalAny?.email || hospitalAny?.hospital_email || "";
  const hospitalLogo = hospitalAny?.logo_url || hospitalAny?.logo || hospitalAny?.hospital_logo_url || hospitalAny?.logoUrl || "";
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [editingCompleted, setEditingCompleted] = useState(false);
  const [editInstance, setEditInstance] = useState(0);
  const [labValues, setLabValues] = useState("");
  const [parametersComplete, setParametersComplete] = useState(false);
  const [pathologistRemarks, setPathologistRemarks] = useState("");
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [selectedTest, setSelectedTest] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [myProfile, setMyProfile] = useState<any | null>(null);
  const [staffNames, setStaffNames] = useState<Record<string, string>>({});
  const [staffRoles, setStaffRoles] = useState<Record<string, string>>({});
  const [sendHistory, setSendHistory] = useState<Record<string, SendRecord[]>>({});
  const [showSendHistoryFor, setShowSendHistoryFor] = useState<string | null>(null);
  // Completed page: date filter + pagination
  const [completedDateFilter, setCompletedDateFilter] = useState("all");
  const [completedCustomDate, setCompletedCustomDate] = useState("");
  const [completedPage, setCompletedPage] = useState(1);
  const [pendingPage, setPendingPage] = useState(1);
  const PAGE_SIZE = 10;
  const go = (to: string) => navigate({ to: to as never });
  const sentTestsOf = (order: LabOrder | null): string[] => {
    if (!order?.results) return [];
    const re = new RegExp("=== TEST: (.+?) ===", "g");
    const out: string[] = []; let m: any;
    while ((m = re.exec(order.results)) !== null) { out.push(m[1].trim()); }
    return out;
  };
  const myName = myProfile?.full_name || (user as any)?.user_metadata?.full_name || (user as any)?.email || "Lab Staff";
  const myRole = myProfile?.role || myProfile?.job_title || myProfile?.department || "Lab Scientist";
  // Load my profile + staff names
  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const { data } = await supabase.from("profiles").select("id, full_name, role, job_title, department, email").eq("id", user.id).single();
        if (data) setMyProfile(data);
      } catch {}
    })();
  }, [user?.id]);
  const loadSendHistory = useCallback(async (orderList: LabOrder[]) => {
    if (!hospitalId) return;
    // Try dedicated table first — if it does not exist, fall back to parsing results + handled_by
    try {
      const res: any = await supabase.from("hospital_lab_send_history").select("id, order_id, test_name, sent_by_name, sent_by_role, sent_at, remarks").eq("hospital_id", hospitalId).order("sent_at", { ascending: false }).limit(500);
      if (!res.error && res.data) {
        const map: Record<string, SendRecord[]> = {};
        for (const r of res.data as any[]) { if (!map[r.order_id]) map[r.order_id] = []; map[r.order_id].push({ id: String(r.id), order_id: r.order_id, test_name: r.test_name || "Result", sent_by_name: r.sent_by_name || "Lab Staff", sent_by_role: r.sent_by_role || "", sent_at: r.sent_at, remarks: r.remarks || "" }); }
        // Fill gaps from orders handled_by
        for (const o of orderList) { if (!map[o.id] && o.handled_by) { map[o.id] = [{ id: `fallback-${o.id}`, order_id: o.id, test_name: (o.tests || []).join(", ") || "Result", sent_by_name: staffNames[o.handled_by] || "Lab Staff", sent_by_role: staffRoles[o.handled_by] || "", sent_at: (o as any).result_uploaded_at || o.created_at, remarks: "" }]; } }
        setSendHistory(map);
        return;
      }
    } catch {}
    // Fallback: build from handled_by + result text
    const map: Record<string, SendRecord[]> = {};
    for (const o of orderList) {
      const arr: SendRecord[] = [];
      if (o.handled_by) arr.push({ id: `fallback-${o.id}`, order_id: o.id, test_name: (o.tests || []).join(", ") || "Result", sent_by_name: staffNames[o.handled_by] || "Lab Staff", sent_by_role: staffRoles[o.handled_by] || "", sent_at: (o as any).result_uploaded_at || o.created_at, remarks: "" });
      else if (o.status === "completed" && o.results) arr.push({ id: `fallback2-${o.id}`, order_id: o.id, test_name: (o.tests || []).join(", ") || "Result", sent_by_name: "Lab Staff", sent_by_role: "", sent_at: (o as any).result_uploaded_at || o.created_at, remarks: "" });
      if (arr.length) map[o.id] = arr;
    }
    setSendHistory(map);
  }, [hospitalId, staffNames, staffRoles]);
  const loadLabOrders = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      let rows: any[] = [];
      const attempt1 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, date_of_birth, phone))").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
      if (!attempt1.error) { rows = (attempt1.data ?? []) as any[]; }
      else {
        const attempt2 = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
        if (!attempt2.error) { rows = (attempt2.data ?? []) as any[]; }
        else {
          const attempt3 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, order_kind, tests, test_name, status, clinical_notes, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
          if (attempt3.error) { toast.error(`Could not load laboratory orders: ${attempt3.error.message}`); setOrders([]); return; }
          rows = (attempt3.data ?? []) as any[];
        }
      }
      const needsEnrich = rows.some((o: any) => !o.encounter?.patient && !o.patient);
      let patById: Record<string, any> = {};
      let encById: Record<string, any> = {};
      if (needsEnrich) {
        const encIds = [...new Set(rows.map((o: any) => o.encounter_id).filter(Boolean))];
        if (encIds.length) {
          const { data: encs } = await supabase.from("hospital_encounters").select("id, hospital_patient_id").in("id", encIds as any);
          (encs ?? []).forEach((e: any) => { encById[e.id] = e; });
          const patIds = [...new Set([...rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean), ...(encs ?? []).map((e: any) => e.hospital_patient_id).filter(Boolean)])];
          if (patIds.length) { const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds as any); (pats ?? []).forEach((p: any) => { patById[p.id] = p; }); }
        } else {
          const patIds = [...new Set(rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean))];
          if (patIds.length) { const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds as any); (pats ?? []).forEach((p: any) => { patById[p.id] = p; }); }
        }
      }
      const isLab = (o: any) => {
        const kind = String(o.order_kind || "").toLowerCase().trim();
        if (kind === "lab" || kind === "laboratory" || kind === "pathology" || kind === "blood" || kind === "test") return true;
        if (kind === "radiology" || kind === "imaging" || kind === "scan" || kind === "x-ray" || kind === "xray" || kind === "ultrasound" || kind === "ct" || kind === "mri" || kind === "mammogram") return false;
        const testsText = (Array.isArray(o.tests) ? o.tests.join(" ") : String(o.tests || "")) + " " + String(o.test_name || "") + " " + String(o.service || "");
        const lower = testsText.toLowerCase();
        if (lower.includes("x-ray") || lower.includes("xray") || lower.includes("ultrasound") || lower.includes("scan") || lower.includes("mri") || lower.includes("mammogram") || lower.includes("radiology") || lower.includes("imaging") || lower.includes("ct scan") || lower.includes(" doppler")) return false;
        return true;
      };
      const isAllowed = (o: any) => {
        const vet = String(o.nhis_vetting_status || "").toLowerCase();
        const st = String(o.status || "").toLowerCase();
        const rel = String(o.release_status || "").toLowerCase();
        const hmoApp = String(o.hmo_approval_status || "").toLowerCase();
        const pay = String(o.payment_status || "").toLowerCase();
        const isInsuranceApproved = vet === "approved" || st === "approved" || hmoApp === "approved";
        if (isInsuranceApproved) return true;
        if (rel === "released" || rel === "vetted") return true;
        if (vet === "rejected") return false;
        if (o.requires_approval === true) return pay === "approved" || pay === "paid";
        if (o.release_status) return false;
        return true;
      };
      const filtered = rows.filter(isLab).filter(isAllowed);
      const mapped = filtered.map((order: any) => {
        const encPatId = order.encounter?.hospital_patient_id || encById[order.encounter_id]?.hospital_patient_id || order.hospital_patient_id || order.patient_id || null;
        const patient = order.encounter?.patient || order.patient || patById[encPatId] || patById[order.hospital_patient_id] || null;
        return { ...order, hospital_patient_id: encPatId, patient, tests: order.tests ?? [], test_name: (order.tests ?? []).join(", ") || order.test_name || "", results: order.result_notes ?? order.results ?? null, result_image_url: order.result_path || order.result_image_url || null };
      }) as LabOrder[];
      setOrders(mapped);
      // Staff names for handled_by
      const ids = [...new Set(mapped.map((o) => o.handled_by).filter(Boolean))] as string[];
      if (ids.length) {
        try {
          const { data: profs } = await supabase.from("profiles").select("id, full_name, role, job_title").in("id", ids as any);
          if (profs) {
            const names: Record<string, string> = {}; const roles: Record<string, string> = {};
            for (const p of profs as any[]) { names[p.id] = p.full_name || "Lab Staff"; roles[p.id] = p.role || p.job_title || ""; }
            setStaffNames((prev) => ({ ...prev, ...names })); setStaffRoles((prev) => ({ ...prev, ...roles }));
          }
        } catch {}
      }
      await loadSendHistory(mapped);
    } catch (e: any) { toast.error(`Could not load laboratory orders: ${e?.message || "Unknown error"}`); setOrders([]); }
    finally { setLoading(false); }
  }, [hospitalId, loadSendHistory]);
  useEffect(() => { void loadLabOrders(); }, [loadLabOrders]);
  useEffect(() => {
    if (!hospitalId) return;
    let t: any = null;
    const reloadSoon = () => { if (t) clearTimeout(t); t = setTimeout(() => void loadLabOrders(), 300); };
    const ch = supabase.channel(`lab-live-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon).subscribe();
    const onFocus = () => void loadLabOrders();
    window.addEventListener("focus", onFocus);
    return () => { if (t) clearTimeout(t); window.removeEventListener("focus", onFocus); void supabase.removeChannel(ch); };
  }, [hospitalId, loadLabOrders]);
  function openOrder(order: LabOrder, editCompleted = false, singleTest?: string) {
    const sections = reportSections(editCompleted ? order.results : null);
    setSelectedTest(editCompleted ? null : (singleTest ?? null));
    setSelectedOrder(order);
    setEditingCompleted(editCompleted);
    setEditInstance((instance) => instance + 1);
    setLabValues(sections.parameters);
    setParametersComplete(false);
    setPathologistRemarks(sections.remarks);
    setReportFile(null);
  }
  function closeEditor() { if (uploading) return; setSelectedOrder(null); setEditingCompleted(false); }
  async function handleUploadAndSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) return;
    if (!selectedOrder || !hospitalId) return;
    if (!parametersComplete || !labValues.trim()) { toast.error("Complete every test parameter or mark it Not performed before sending to doctor."); return; }
    setUploading(true);
    let uploadedUrl = selectedOrder.result_image_url;
    try {
      if (reportFile) {
        const extension = reportFile.name.split(".").pop() || "file";
        const fileName = `lab-${hospitalId}/${selectedOrder.id}-${Date.now()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("hospital-diagnostics").upload(fileName, reportFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("hospital-diagnostics").getPublicUrl(fileName);
        uploadedUrl = data.publicUrl;
      }
      const thisTest = selectedTest ?? selectedOrder.tests.join(", ");
      const alreadySent = editingCompleted ? [] : sentTestsOf(selectedOrder);
      const testHeader = `=== TEST: ${thisTest} ===`;
      const footer = `\n\n--- PREPARED & SENT BY: ${myName} (${myRole}) on ${new Date().toLocaleString("en-NG")} ---`;
      const thisSection = `${testHeader}\n${PARAMETER_SECTION}\n${labValues.trim()}\n\n${REMARKS_SECTION}\n${pathologistRemarks.trim()}${footer}`;
      const existing = (selectedOrder.results ?? "").trim();
      const report = editingCompleted ? thisSection : (existing ? `${existing}\n\n${thisSection}` : thisSection);
      const sentAfter = Array.from(new Set([...alreadySent, thisTest]));
      const allSent = editingCompleted || selectedOrder.tests.every((tt) => sentAfter.includes(tt));
      const basePayload: any = { status: allSent ? "completed" : "in_progress", result_notes: report, result_uploaded_at: new Date().toISOString(), handled_by: user?.id ?? null };
      let updateError: any = null;
      const try1 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload, result_path: uploadedUrl, result_image_url: uploadedUrl, updated_at: new Date().toISOString() }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
      if (try1.error) {
        const m = String(try1.error.message || "").toLowerCase();
        if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) {
          const try2 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
          updateError = try2.error;
        } else { updateError = try1.error; }
      }
      if (updateError) {
        const dupMsg = String((updateError as any)?.message || "").toLowerCase();
        if (dupMsg.includes("one_open_visit_per_patient") || dupMsg.includes("duplicate key")) {
          toast.success("Result already sent — Doctor already has this patient open. No need to send again.");
          setSelectedOrder(null); setEditingCompleted(false);
          await loadLabOrders();
          return;
        }
        throw updateError;
      }
      // Record send history — try dedicated table, ignore if table does not exist (fallback is in report footer + handled_by)
      try {
        await supabase.from("hospital_lab_send_history").insert({ hospital_id: hospitalId, order_id: selectedOrder.id, encounter_id: selectedOrder.encounter_id, hospital_patient_id: selectedOrder.hospital_patient_id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_by_id: user?.id ?? null, sent_at: new Date().toISOString(), remarks: pathologistRemarks.trim() || null });
      } catch {}
      // Local history so it shows instantly even without the table
      const rec: SendRecord = { id: `local-${Date.now()}`, order_id: selectedOrder.id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_at: new Date().toISOString(), remarks: pathologistRemarks.trim() };
      setSendHistory((prev) => ({ ...prev, [selectedOrder.id]: [rec, ...(prev[selectedOrder.id] || [])] }));
      if (allSent && selectedOrder.encounter_id) {
        const { error: encError } = await supabase.from("hospital_encounters").update({ stage: "review", status: "waiting_for_review" } as never).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
        if (encError) {
          const em = String(encError.message || "").toLowerCase();
          if (em.includes("one_open_visit_per_patient") || em.includes("duplicate key")) {
            // Already has an open visit / already in review - not an error, ignore it.
          } else {
            toast.error(`Result saved but encounter not moved to review: ${encError.message}`);
          }
        }
      }
      toast.success(allSent ? (editingCompleted ? "Corrected report saved and RE-SENT TO DOCTOR." : "✓ Result SENT TO DOCTOR — order completed, doctor can now review.") : `✓ Result for ${thisTest} SENT TO DOCTOR (${sentAfter.length}/${selectedOrder.tests.length}). ${selectedOrder.tests.length - sentAfter.length} test(s) remaining.`);
      setSelectedOrder(null); setEditingCompleted(false);
      await loadLabOrders();
    } catch (error) {
      const em = String((error as any)?.message || error || "").toLowerCase();
      if (em.includes("one_open_visit_per_patient") || em.includes("duplicate key")) {
        toast.success("Result already sent — Doctor already has this patient open.");
        setSelectedOrder(null); setEditingCompleted(false);
        await loadLabOrders();
      } else {
        toast.error(labReportError(error));
      }
    } finally { setUploading(false); }
  }
  function preparerNameFor(order: LabOrder) {
    const hist = sendHistory[order.id];
    if (hist && hist.length) return `${hist[0].sent_by_name}${hist[0].sent_by_role ? ` (${hist[0].sent_by_role})` : ""}`;
    if (order.handled_by && staffNames[order.handled_by]) return `${staffNames[order.handled_by]}${staffRoles[order.handled_by] ? ` (${staffRoles[order.handled_by]})` : ""}`;
    if (order.handled_by === user?.id) return `${myName} (${myRole})`;
    return "Lab Staff";
  }
  function printOrder(order: LabOrder) {
    const sections = reportSections(order.results);
    const hist = sendHistory[order.id] || [];
    const preparer = preparerNameFor(order);
    const logoHtml = hospitalLogo ? `<img src="${hospitalLogo}" style="height:64px;width:64px;object-fit:contain;border-radius:8px;" onerror="this.style.display='none'" />` : `<div style="width:64px;height:64px;background:#0056D2;color:#fff;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;">V</div>`;
    const historyHtml = hist.length ? hist.map((h) => `<tr><td style="padding:6px;border:1px solid #ddd;">${h.test_name}</td><td style="padding:6px;border:1px solid #ddd;">${h.sent_by_name}${h.sent_by_role ? ` (${h.sent_by_role})` : ""}</td><td style="padding:6px;border:1px solid #ddd;">${fmtDateTime(h.sent_at)}</td></tr>`).join("") : `<tr><td colspan="3" style="padding:8px;border:1px solid #ddd;">${preparer} — ${fmtDateTime((order as any).result_uploaded_at || order.created_at)}</td></tr>`;
    const html = `<!DOCTYPE html><html><head><title>Lab Result - ${order.patient?.full_name || "Patient"}</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111} .head{display:flex;gap:16px;align-items:center;border-bottom:4px solid #0056D2;padding-bottom:12px} .blue{color:#0056D2} table{width:100%;border-collapse:collapse;margin-top:12px} th{background:#0056D2;color:#fff;padding:8px;text-align:left} td{padding:6px;border:1px solid #ddd} .box{border:2px solid #0056D2;border-radius:12px;padding:14px;margin-top:12px} .footer{margin-top:24px;display:flex;justify-content:space-between;border-top:2px solid #0056D2;padding-top:12px} @media print{.noprint{display:none}}</style></head><body><button class="noprint" onclick="window.print()" style="background:#0056D2;color:#fff;border:none;padding:10px 18px;border-radius:999px;font-weight:900;cursor:pointer;">🖨️ Print / Save PDF</button><div class="head">${logoHtml}<div><h1 style="margin:0;font-size:26px;">${hospitalName}</h1><p style="margin:2px 0;color:#444;">${hospitalAddress}${hospitalPhone ? ` • Tel: ${hospitalPhone}` : ""}${hospitalEmail ? ` • ${hospitalEmail}` : ""}</p><p style="margin:2px 0;font-weight:900;color:#0056D2;">LABORATORY & PATHOLOGY RESULT</p></div></div><div class="box"><b>Patient:</b> ${order.patient?.full_name || "—"} &nbsp;|&nbsp; <b>MRN:</b> ${order.patient?.mrn || "—"} &nbsp;|&nbsp; <b>Phone:</b> ${order.patient?.phone || "—"} &nbsp;|&nbsp; <b>DOB:</b> ${fmtDateOnly(order.patient?.date_of_birth)}<br/><b>Tests:</b> ${(order.tests || []).join(", ") || "—"}<br/><b>Requested:</b> ${fmtDateTime(order.created_at)} &nbsp;|&nbsp; <b>Reported:</b> ${fmtDateTime((order as any).result_uploaded_at || order.created_at)}<br/><b>Clinical notes:</b> ${order.clinical_notes || "—"}</div><h3 class="blue">TEST PARAMETER VALUES & METRICS</h3><pre style="white-space:pre-wrap;background:#F0F7FF;border:1px solid #BFD9FF;border-radius:10px;padding:14px;font-size:14px;line-height:1.6;">${(sections.parameters || "No parameters recorded").replace(new RegExp("&", "g"), "&amp;").replace(new RegExp("<", "g"), "&lt;")}</pre><h3 class="blue">PATHOLOGIST REMARKS & CLINICAL INTERPRETATION</h3><div style="background:#FFFDF0;border:1px solid #F5D67A;border-radius:10px;padding:14px;">${(sections.remarks || "No remarks").replace(new RegExp("\\n", "g"), "<br/>")}</div>${order.result_image_url ? `<p><a href="${order.result_image_url}" target="_blank">View attached lab document</a></p>` : ""}<h3 class="blue">SEND HISTORY — WHO PREPARED / SENT THIS RESULT</h3><table><tr><th>Test</th><th>Prepared & Sent By (Staff Profile Name)</th><th>Date / Time Sent</th></tr>${historyHtml}</table><div class="footer"><div><b>Prepared / Worked on sample by:</b><br/><span style="font-size:18px;font-weight:900;">${preparer}</span><br/><span style="color:#555;">Lab Scientist / Pathologist</span><br/><br/>Signature: ___________________</div><div><b>Hospital:</b><br/>${hospitalName}<br/>${hospitalAddress}<br/>${hospitalPhone || ""}</div></div><p style="text-align:center;color:#777;font-size:12px;margin-top:16px;">This result was generated from ${hospitalName} Laboratory. Verify with hospital stamp. </p></body></html>`;
    const w = window.open("", "_blank");
    if (!w) { toast.error("Popup blocked — allow popups to print"); return; }
    w.document.write(html); w.document.close(); w.focus();
  }
  const pendingOrders = orders.filter((order) => order.status !== "completed");
  const completedOrders = orders.filter((order) => order.status === "completed");
  const filteredBySearch = (list: LabOrder[]) => {
    const term = query.trim().toLowerCase();
    if (!term) return list;
    return list.filter((order) => order.patient?.full_name?.toLowerCase().includes(term) || order.patient?.mrn?.toLowerCase().includes(term) || order.tests.join(" ").toLowerCase().includes(term));
  };
  const completedFiltered = useMemo(() => {
    let list = filteredBySearch(completedOrders);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const yest = new Date(today); yest.setDate(yest.getDate() - 1);
    const d7 = new Date(today); d7.setDate(d7.getDate() - 7);
    const d30 = new Date(today); d30.setDate(d30.getDate() - 30);
    if (completedDateFilter === "today") list = list.filter((o) => new Date(o.created_at) >= today);
    else if (completedDateFilter === "yesterday") list = list.filter((o) => { const d = new Date(o.created_at); return d >= yest && d < today; });
    else if (completedDateFilter === "7days") list = list.filter((o) => new Date(o.created_at) >= d7);
    else if (completedDateFilter === "30days") list = list.filter((o) => new Date(o.created_at) >= d30);
    else if (completedDateFilter === "custom" && completedCustomDate) list = list.filter((o) => String(o.created_at || "").slice(0, 10) === completedCustomDate);
    return list;
  }, [completedOrders, query, completedDateFilter, completedCustomDate]);
  const pendingFiltered = useMemo(() => filteredBySearch(pendingOrders), [pendingOrders, query]);
  const completedTotalPages = Math.max(1, Math.ceil(completedFiltered.length / PAGE_SIZE));
  const completedSafePage = Math.min(completedPage, completedTotalPages);
  const completedPageItems = completedFiltered.slice((completedSafePage - 1) * PAGE_SIZE, completedSafePage * PAGE_SIZE);
  const pendingTotalPages = Math.max(1, Math.ceil(pendingFiltered.length / PAGE_SIZE));
  const pendingSafePage = Math.min(pendingPage, pendingTotalPages);
  const pendingPageItems = pendingFiltered.slice((pendingSafePage - 1) * PAGE_SIZE, pendingSafePage * PAGE_SIZE);
  useEffect(() => { setCompletedPage(1); }, [query, completedDateFilter, completedCustomDate]);
  useEffect(() => { setPendingPage(1); }, [query]);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = useMemo(() => orders.filter((o) => String(o.created_at || "").slice(0, 10) === todayStr), [orders, todayStr]);
  const inProgress = useMemo(() => orders.filter((o) => o.status === "in_progress"), [orders]);
  const trend = useMemo(() => {
    const out: { label: string; total: number; completed: number }[] = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const key = d.toISOString().slice(0, 10); const day = orders.filter((o) => String(o.created_at || "").slice(0, 10) === key); out.push({ label: d.toLocaleDateString("en-NG", { weekday: "short" }), total: day.length, completed: day.filter((x) => x.status === "completed").length }); }
    return out;
  }, [orders]);
  const maxTrend = Math.max(1, ...trend.map((t) => t.total));
  const byTest = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of orders) for (const t of o.tests) m.set(t, (m.get(t) || 0) + 1);
    const total = Math.max(1, [...m.values()].reduce((a, b) => a + b, 0));
    return [...m.entries()].map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [orders]);
  const completionPct = orders.length ? Math.round((completedOrders.length / orders.length) * 100) : 0;
  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Laboratory & Pathology Suite" description="Manage laboratory requisitions, capture structured parameter results, attach reports, and publish findings." allowed={["lab_scientist", "hospital_admin", "doctor", "nurse"]}>
      <StaffSessionBanner />
      <div className="space-y-6">
        <div className="rounded-2xl p-5 text-white shadow-lg flex flex-wrap justify-between gap-3 items-center" style={{ background: `linear-gradient(135deg, ${BLUE} 0%, #003A8C 55%, ${TEAL} 100%)` }}>
          <div><h2 className="text-xl font-black">Laboratory</h2><p className="text-sm text-blue-100 mt-0.5">Enter result and send to doctor.</p></div>
        </div>
        <Tabs value={tab} onValueChange={setTab} className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <TabsList className="h-auto rounded-2xl border bg-white p-1.5 flex flex-wrap"><TabsTrigger value="dashboard" className="rounded-xl cursor-pointer">📊 Dashboard</TabsTrigger><TabsTrigger value="pending" className="rounded-xl cursor-pointer">Pending ({pendingOrders.length})</TabsTrigger><TabsTrigger value="completed" className="rounded-xl cursor-pointer">Completed ({completedOrders.length})</TabsTrigger></TabsList>
            <div className="relative w-full sm:max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patient, MRN, or test" className="rounded-xl bg-white pl-9" /></div>
          </div>
          <TabsContent value="dashboard" className="mt-0 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard title="Total Samples Today" value={todayOrders.length} icon={<TestTube2 className="h-6 w-6" />} tone="blue" hint="Open pending queue →" onClick={() => setTab("pending")} />
              <MetricCard title="Pending lab tests" value={pendingOrders.length} icon={<Clock className="h-6 w-6" />} tone="amber" hint="Open pending queue →" onClick={() => setTab("pending")} />
              <MetricCard title="In Progress (Partially Sent)" value={inProgress.length} icon={<FlaskConical className="h-6 w-6" />} tone="blue" hint="Open pending queue →" onClick={() => setTab("pending")} />
              <MetricCard title="Completed results" value={completedOrders.length} icon={<FileCheck className="h-6 w-6" />} tone="teal" hint="Open completed →" onClick={() => setTab("completed")} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="rounded-2xl border-slate-200 bg-white shadow-sm cursor-pointer hover:shadow-md hover:border-blue-200 transition-shadow" onClick={() => setTab("pending")}><CardHeader className="pb-2"><CardTitle className="text-sm font-black flex gap-1 items-center"><TrendingUp className="h-4 w-4" style={{ color: BLUE }} /> Sample Throughput — Last 7 Days (Real)</CardTitle></CardHeader><CardContent><div className="flex items-end gap-2 h-">{trend.map((t) => (<div key={t.label} className="flex-1 flex flex-col items-center gap-1"><span className="text- font-bold">{t.completed}/{t.total}</span><div className="w-full rounded-t-lg" style={{ height: `${Math.max(8, (t.total / maxTrend) * 90)}px`, background: t.completed === t.total && t.total > 0 ? TEAL : BLUE, opacity: t.total === 0 ? 0.25 : 1 }} /><span className="text- text-gray-500">{t.label}</span></div>))}</div><p className="text- text-gray-500 mt-2">Blue = total orders that day. Teal = all completed. Numbers = completed / total. Tap card to open Pending queue.</p><Button type="button" size="sm" className="w-full mt-3 rounded-full font-bold cursor-pointer" style={{ background: BLUE, color: "white" }} onClick={(e) => { e.stopPropagation(); setTab("pending"); }}>Work Queue →</Button></CardContent></Card>
              <Card className="rounded-2xl border-slate-200 bg-white shadow-sm cursor-pointer hover:shadow-md hover:border-blue-200 transition-shadow" onClick={() => setTab("pending")}><CardHeader className="pb-2"><CardTitle className="text-sm font-black">🧪 Test Volume by Test (Real)</CardTitle></CardHeader><CardContent className="space-y-2">{byTest.length === 0 && <p className="text-xs text-gray-500">No lab orders yet.</p>}{byTest.map((d) => (<div key={d.name}><div className="flex justify-between text-xs"><span className="truncate mr-2">{d.name}</span><b>{d.count} • {d.pct}%</b></div><div className="h-2.5 bg-[#eef2f2] rounded-full overflow-hidden mt-1"><div className="h-full rounded-full" style={{ width: `${d.pct}%`, background: BLUE }} /></div></div>))}<div className="flex justify-between text-xs font-bold border-t pt-2"><span>Completion Rate</span><span>{completionPct}%</span></div><Button type="button" size="sm" variant="outline" className="w-full rounded-full font-bold cursor-pointer" onClick={(e) => { e.stopPropagation(); setTab("completed"); }}>View Completed →</Button></CardContent></Card>
            </div>
            <Card className="rounded-2xl border-slate-200 bg-white shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-sm font-black">Recent Pending</CardTitle></CardHeader><CardContent className="space-y-2">{pendingOrders.slice(0, 5).length === 0 && <p className="text-xs text-gray-500 bg-emerald-50 border border-emerald-100 rounded-xl p-3">✓ Nothing pending. All results sent.</p>}{pendingOrders.slice(0, 5).map((o) => (<div key={o.id} className="flex justify-between gap-2 border rounded-xl p-2.5 text-xs items-center"><div className="min-w-0"><b className="truncate block">{o.patient?.full_name || "Patient"} • MRN: {o.patient?.mrn || "—"}</b><span className="text-gray-500">{o.tests.join(", ")}</span>{String(o.nhis_vetting_status || "").toLowerCase() === "approved" ? <span className="ml-2 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-">✓ {String(o.payer_type || "").toLowerCase().includes("nhis") ? "NHIS" : "HMO"} Approved → Lab</span> : null}</div><Button type="button" size="sm" className="rounded-full font-bold cursor-pointer shrink-0" style={{ background: BLUE, color: "white" }} onClick={() => openOrder(o, false, o.tests.find((t) => !sentTestsOf(o).includes(t)) || undefined)}>Enter Result & Send →</Button></div>))}{pendingOrders.length > 5 && <Button type="button" size="sm" variant="outline" className="w-full rounded-full font-bold cursor-pointer" onClick={() => setTab("pending")}>View all {pendingOrders.length} pending →</Button>}</CardContent></Card>
          </TabsContent>
          <TabsContent value="pending" className="mt-0"><div className="flex justify-between items-center mb-3 flex-wrap gap-2"><p className="text-sm font-bold">Pending — Page {pendingSafePage} of {pendingTotalPages} • {pendingFiltered.length} order(s) • 10 per page</p><div className="flex gap-1"><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={pendingSafePage <= 1} onClick={() => setPendingPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /> Prev</Button><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={pendingSafePage >= pendingTotalPages} onClick={() => setPendingPage((p) => Math.min(pendingTotalPages, p + 1))}>Next <ChevronRight className="h-4 w-4" /></Button></div></div><OrderList orders={pendingPageItems} pending onOpen={openOrder} loading={loading} onPrint={printOrder} sendHistory={sendHistory} preparerNameFor={preparerNameFor} showHistoryFor={showSendHistoryFor} setShowHistoryFor={setShowSendHistoryFor} /><div className="flex justify-center gap-1 mt-3 flex-wrap">{Array.from({ length: pendingTotalPages }, (_, i) => i + 1).slice(0, 10).map((p) => (<Button key={p} size="sm" variant={p === pendingSafePage ? "default" : "outline"} className="rounded-full cursor-pointer" style={p === pendingSafePage ? { background: BLUE, color: "white" } : undefined} onClick={() => setPendingPage(p)}>{p}</Button>))}</div></TabsContent>
          <TabsContent value="completed" className="mt-0">
            <Card className="rounded-2xl border-2 border-blue-200 bg-blue-50/50 p-4 mb-3"><div className="flex flex-wrap gap-2 items-center"><span className="text-sm font-black flex items-center gap-1"><CalendarDays className="h-4 w-4" style={{ color: BLUE }} /> Filter Completed by Date:</span><select value={completedDateFilter} onChange={(e) => setCompletedDateFilter(e.target.value)} className="rounded-full border-2 px-3 py-2 bg-white font-bold text-sm cursor-pointer"><option value="all">All dates</option><option value="today">Today</option><option value="yesterday">Yesterday</option><option value="7days">Last 7 days</option><option value="30days">Last 30 days</option><option value="custom">Pick a date...</option></select>{completedDateFilter === "custom" ? <Input type="date" value={completedCustomDate} onChange={(e) => setCompletedCustomDate(e.target.value)} className="w-[160px] rounded-full bg-white" /> : null}<span className="text-sm font-bold ml-auto">Page {completedSafePage} of {completedTotalPages} • {completedFiltered.length} result(s) • 10 per page</span><div className="flex gap-1"><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={completedSafePage <= 1} onClick={() => setCompletedPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /> Prev</Button><Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={completedSafePage >= completedTotalPages} onClick={() => setCompletedPage((p) => Math.min(completedTotalPages, p + 1))}>Next <ChevronRight className="h-4 w-4" /></Button></div></div></Card>
            <OrderList orders={completedPageItems} onOpen={openOrder} loading={loading} onPrint={printOrder} sendHistory={sendHistory} preparerNameFor={preparerNameFor} showHistoryFor={showSendHistoryFor} setShowHistoryFor={setShowSendHistoryFor} />
            <div className="flex justify-center gap-1 mt-3 flex-wrap">{Array.from({ length: completedTotalPages }, (_, i) => i + 1).slice(0, 15).map((p) => (<Button key={p} size="sm" variant={p === completedSafePage ? "default" : "outline"} className="rounded-full cursor-pointer" style={p === completedSafePage ? { background: BLUE, color: "white" } : undefined} onClick={() => setCompletedPage(p)}>{p}</Button>))}</div>
          </TabsContent>
        </Tabs>
      </div>
      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => { if (!open) closeEditor(); }}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] max-w-5xl max-h-[90dvh] overflow-y-auto rounded-2xl p-4 sm:p-6 flex flex-col">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-base font-extrabold"><FlaskConical className="h-5 w-5 text-[#0056D2]" />{editingCompleted ? "Edit & Resend Completed Report" : selectedTest ? `Enter Values & Send — ${selectedTest}` : "Enter Lab Values & Send to Doctor"}</DialogTitle><DialogDescription>Patient: <strong>{selectedOrder?.patient?.full_name ?? "Unknown patient"}</strong> ({selectedOrder?.patient?.mrn ?? "No MRN"}) · Test: <strong>{selectedTest ?? selectedOrder?.tests.join(", ")}</strong></DialogDescription></DialogHeader>
          {editingCompleted ? <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">Saving will replace the current report for this order and make the corrected version available to the doctor and patient record.</p> : null}
          <form onSubmit={handleUploadAndSubmit} className="space-y-4 pt-2 flex flex-col min-h-0">
            {selectedOrder?.clinical_notes ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"><strong>Doctor&apos;s instructions / notes:</strong> {selectedOrder.clinical_notes}</div> : null}
            <section className="space-y-3 rounded-xl border-2 border-blue-100 bg-white p-3 sm:p-4"><h2 className="text-sm font-black" style={{ color: BLUE }}>Test Parameters <span className="text-destructive">*</span></h2><div className="overflow-x-auto -mx-1 px-1"><div className="min-w-[520px] sm:min-w-0">{selectedOrder ? <HospitalLabResults key={`${selectedOrder.id}-${editInstance}`} tests={selectedTest ? [selectedTest] : selectedOrder.tests} initialReport={labValues} onChange={(report, complete) => { setLabValues(report); setParametersComplete(complete); }} /> : null}</div></div><p className="text-xs font-bold">{parametersComplete ? "✓ All parameters filled — use SEND TO DOCTOR below." : "Fill all parameters above, then use SEND TO DOCTOR below."}</p></section>
            <div className="space-y-2"><Label htmlFor="pathologist-remarks" className="font-bold">Pathologist Remarks & Clinical Interpretation</Label><Textarea id="pathologist-remarks" rows={4} value={pathologistRemarks} onChange={(event) => setPathologistRemarks(event.target.value)} placeholder="Add remarks (optional)" /></div>
            <div className="space-y-2"><Label htmlFor="lab-report-file" className="font-bold">Attach laboratory document / PDF scan (optional)</Label><Input id="lab-report-file" type="file" accept="image/*,application/pdf" onChange={(event) => setReportFile(event.target.files?.[0] ?? null)} />{reportFile ? <p className="text-xs text-slate-500">Selected: {reportFile.name}</p> : selectedOrder?.result_image_url ? <p className="text-xs text-slate-500">Current attachment will remain unless you upload a replacement.</p> : null}</div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sticky bottom-0 bg-white pt-3 pb-1 border-t mt-2 -mx-4 px-4 sm:-mx-6 sm:px-6">
              <Button type="button" variant="outline" disabled={uploading} onClick={closeEditor} className="rounded-full w-full sm:w-auto">Cancel</Button>
              <Button type="submit" disabled={uploading || !parametersComplete} className="gap-2 rounded-full font-black text-white px-5 py-3 text-sm sm:text-base cursor-pointer disabled:opacity-50 shadow-lg w-full sm:w-auto justify-center" style={{ background: BLUE }}>{uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}{uploading ? "SENDING..." : editingCompleted ? "SAVE & RE-SEND TO DOCTOR" : selectedTest ? `SEND ${selectedTest} TO DOCTOR` : "SEND TO DOCTOR"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </HospitalPortalShell>
  );
}
function MetricCard({ title, value, icon, tone, hint, onClick }: { title: string; value: number; icon: ReactNode; tone: "amber" | "teal" | "blue"; hint: string; onClick: () => void }) {
  const color = { amber: "border-amber-200 bg-amber-50 text-amber-700", teal: "border-blue-100 bg-blue-50 text-[#0056D2]", blue: "border-blue-200 bg-blue-50 text-blue-700" }[tone];
  return (<Card onClick={onClick} className="rounded-2xl border-slate-200 bg-white shadow-sm cursor-pointer hover:shadow-md hover:border-blue-200 transition-shadow"><CardContent className="flex items-center justify-between p-5"><div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</p><p className="mt-1 text-2xl font-black text-slate-900">{value}</p><p className="text- font-bold text-[#0056D2] mt-1">{hint}</p></div><div className={`grid h-12 w-12 place-items-center rounded-2xl border ${color}`}>{icon}</div></CardContent></Card>);
}
function OrderList({ orders, pending = false, onOpen, loading, onPrint, sendHistory, preparerNameFor, showHistoryFor, setShowHistoryFor }: { orders: LabOrder[]; pending?: boolean; onOpen: (order: LabOrder, editCompleted?: boolean, singleTest?: string) => void; loading: boolean; onPrint: (o: LabOrder) => void; sendHistory: Record<string, SendRecord[]>; preparerNameFor: (o: LabOrder) => string; showHistoryFor: string | null; setShowHistoryFor: (id: string | null) => void }) {
  if (loading && !orders.length) return <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Loading laboratory orders…</CardContent></Card>;
  if (!orders.length) return <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">No {pending ? "pending" : "completed"} laboratory orders found for this filter / page.</CardContent></Card>;
  return <div className="space-y-4">{orders.map((order) => {
    const hist = sendHistory[order.id] || [];
    return (
    <Card key={order.id} className="rounded-2xl border-2 border-slate-200 bg-white shadow-sm hover:border-blue-300">
      <CardHeader className="pb-3"><div className="flex flex-wrap items-start justify-between gap-3"><div className="space-y-1 flex gap-3"><div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-black shrink-0" style={{ background: pending ? BLUE : TEAL }}>{initials(order.patient?.full_name)}</div><div><CardTitle className="text-base">{order.patient?.full_name ?? "Unknown patient"}</CardTitle><p className="text-xs text-muted-foreground">MRN: {order.patient?.mrn ?? "—"} • Phone: {order.patient?.phone || "—"} • Requested {fmtDateTime(order.created_at)}</p>{String(order.nhis_vetting_status || "").toLowerCase() === "approved" ? <span className="inline-block bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-">✓ {String(order.payer_type || "").toLowerCase().includes("nhis") ? "NHIS" : "HMO"} Approved → Lab</span> : null}<p className="text-xs mt-1"><span className="font-bold flex items-center gap-1"><User className="h-3 w-3" />Worked on sample by:</span> <span className="font-black" style={{ color: BLUE }}>{preparerNameFor(order)}</span>{hist.length ? <span className="text-muted-foreground"> • Sent {fmtDateTime(hist[0].sent_at)}</span> : null}</p></div></div><Badge variant={pending ? "secondary" : "default"} className="rounded-full">{pending ? order.status.replaceAll("_", " ") : "Completed ✓ Sent to Doctor"}</Badge></div></CardHeader>
      <CardContent className="space-y-3"><p className="text-sm font-bold" style={{ color: BLUE }}>Tests: {order.tests.join(", ") || "No tests listed"}</p>
        {order.clinical_notes ? <p className="text-sm text-slate-600"><strong>Clinical notes:</strong> {order.clinical_notes}</p> : null}
        {!pending && order.results ? <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700 max-h-[220px] overflow-y-auto">{order.results}</pre> : null}
        <div className="flex flex-wrap gap-2">
          {order.result_image_url ? <a href={order.result_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0056D2] hover:underline"><ExternalLink className="h-4 w-4" />View attached report</a> : null}
          {!pending ? <Button type="button" onClick={() => onPrint(order)} className="gap-2 rounded-full font-black text-white cursor-pointer" style={{ background: BLUE }}><Printer className="h-4 w-4" />🖨️ PRINT RESULT</Button> : null}
          <Button type="button" variant="outline" onClick={() => setShowHistoryFor(showHistoryFor === order.id ? null : order.id)} className="gap-2 rounded-full font-bold cursor-pointer"><History className="h-4 w-4" />{showHistoryFor === order.id ? "Hide Send History" : `Send History (${hist.length || (order.status === "completed" ? 1 : 0)})`}</Button>
          {!pending ? <Button type="button" onClick={() => onOpen(order, true)} variant="outline" className="gap-2 rounded-xl border-blue-100 text-[#0056D2] hover:bg-blue-50 cursor-pointer"><Pencil className="h-4 w-4" />Edit & Resend to Doctor</Button> : null}
        </div>
        {showHistoryFor === order.id ? <div className="rounded-xl bg-blue-50 border-2 border-blue-200 p-3 text-sm"><p className="font-black flex items-center gap-1"><History className="h-4 w-4" style={{ color: BLUE }} /> Send History — Who Prepared & Sent</p>{hist.length === 0 ? <p className="text-xs text-muted-foreground mt-1">No separate history row yet. Preparer from order: <b>{preparerNameFor(order)}</b> • {fmtDateTime((order as any).result_uploaded_at || order.created_at)}. New sends from now on are recorded here with staff profile name.</p> : hist.map((h) => (<div key={h.id} className="flex flex-wrap justify-between gap-2 bg-white rounded-lg border p-2 mt-2"><span><b>{h.test_name}</b> — Sent by <b>{h.sent_by_name}</b>{h.sent_by_role ? ` (${h.sent_by_role})` : ""}</span><span className="text-xs text-muted-foreground">{fmtDateTime(h.sent_at)}</span></div>))}</div> : null}
        {pending ? <div className="space-y-2">{order.tests.map((testName) => { const sent = (order.results ?? "").includes(`=== TEST: ${testName} ===`); return (<div key={testName} className="flex items-center justify-between gap-2 rounded-xl border p-2"><span className="text-sm font-medium">{testName} {sent ? <Badge className="bg-blue-50 text-[#0056D2]">Sent ✓ to Doctor</Badge> : <Badge variant="secondary">Pending</Badge>}</span><Button type="button" disabled={sent} onClick={() => onOpen(order, false, testName)} className="gap-2 rounded-xl font-black text-white hover:opacity-90 cursor-pointer disabled:opacity-50" style={{ background: BLUE }}><Send className="h-4 w-4" />{sent ? "Sent ✓" : `📤 SEND ${testName} TO DOCTOR`}</Button></div>); })}<p className="text-xs text-slate-500">Order completes when the last test is sent.</p></div> : null}
      </CardContent>
    </Card>
    );
  })}</div>;
}
