// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import StaffSessionBanner from "@/components/StaffSessionBanner";
import { RefreshCw, Search, FileCheck, Upload, Image as ImageIcon, CheckCircle2, Clock, Printer, Loader2, Eye, Pencil, ChevronLeft, ChevronRight, Calendar, X, Send } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-radiology")({
  head: () => ({
    meta: [
      { title: "Hospital Radiology & Imaging — Vicar Specialist Hospital" },
      { name: "description", content: "Complete hospital imaging queue, scan result uploads, radiology reporting, and doctor sign-offs." },
      { property: "og:title", content: "Hospital Radiology & Imaging — Vicar Specialist Hospital" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HospitalRadiology,
});

type DiagnosticOrder = {
  id: string;
  hospital_id: string;
  hospital_patient_id: string;
  encounter_id: string | null;
  order_kind: string;
  test_name: string;
  tests?: string[];
  status: string;
  clinical_notes: string | null;
  results: string | null;
  result_image_url: string | null;
  result_path?: string | null;
  created_at: string;
  updated_at?: string;
  result_uploaded_at?: string;
  handled_by?: string | null;
  patient?: {
    id?: string;
    full_name: string;
    mrn: string;
    gender: string | null;
    date_of_birth: string | null;
    phone: string | null;
    age?: number | null;
    address?: string | null;
    blood_group?: string | null;
    blood_type?: string | null;
    hmo?: string | null;
    hmo_provider?: string | null;
    hmo_name?: string | null;
    email?: string | null;
    genotype?: string | null;
    marital_status?: string | null;
    occupation?: string | null;
    next_of_kin?: string | null;
    next_of_kin_phone?: string | null;
    emergency_contact?: string | null;
    allergies?: string | null;
  };
};

function parseRadReport(raw: string | null) {
  const out = { findings: "", impression: "", technique: "", recommendation: "", radiologist: "", reportDate: "" };
  if (!raw) return out;
  const t = String(raw);
  const get = (label: string) => {
    const idx = t.toUpperCase().indexOf(label);
    if (idx === -1) return "";
    const rest = t.slice(idx + label.length);
    const nextLabels = ["IMPRESSION:", "TECHNIQUE:", "RECOMMENDATION:", "RADIOLOGIST:", "REPORT DATE:", "FINDINGS:"];
    let end = rest.length;
    for (const l of nextLabels) {
      const n = rest.toUpperCase().indexOf(l);
      if (n !== -1 && n < end) end = n;
    }
    return rest.slice(0, end).trim();
  };
  out.findings = get("FINDINGS:");
  out.impression = get("IMPRESSION:");
  out.technique = get("TECHNIQUE:");
  out.recommendation = get("RECOMMENDATION:");
  out.radiologist = get("RADIOLOGIST:");
  out.reportDate = get("REPORT DATE:");
  if (!out.findings && !out.impression) {
    out.findings = t;
  }
  return out;
}

function calcAge(dob: string | null, age?: number | null) {
  if (age != null) return String(age);
  if (!dob) return "-";
  const d = new Date(dob);
  if (isNaN(d.getTime())) return "-";
  return String(Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000)));
}

function fmtDate(v: string | null | undefined) {
  if (!v) return "-";
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString("en-NG");
}

function escapeHtml(s: string | null | undefined) {
  let out = String(s == null ? "-" : s);
  out = out.split("&").join("&amp;");
  out = out.split("<").join("&lt;");
  out = out.split(">").join("&gt;");
  out = out.split('"').join("&quot;");
  return out;
}

function HospitalRadiology() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospital: any = ctx.hospital || {};
  const hospitalName = hospital?.name || hospital?.hospital_name || "Vicar Specialist Hospital";
  const hospitalAddress = hospital?.address || hospital?.location || hospital?.full_address || hospital?.address_line || hospital?.city || "Agbor, Delta State, Nigeria";
  const hospitalPhone = hospital?.phone || hospital?.phone_number || hospital?.contact_phone || "";
  const hospitalEmail = hospital?.email || hospital?.contact_email || "";
  const hospitalRc = hospital?.rc_number || hospital?.cac_number || hospital?.registration_number || "";
  const hospitalLogo = hospital?.logo_url || hospital?.logo || hospital?.logoUrl || hospital?.image_url || hospital?.avatar_url || "";

  const [orders, setOrders] = useState<DiagnosticOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending");
  const [query, setQuery] = useState("");
  const [completedQuery, setCompletedQuery] = useState("");
  const [completedDate, setCompletedDate] = useState("");
  const [completedPage, setCompletedPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<DiagnosticOrder | null>(null);
  const [editingCompleted, setEditingCompleted] = useState(false);
  const [viewOrder, setViewOrder] = useState<DiagnosticOrder | null>(null);
  const [findings, setFindings] = useState("");
  const [impression, setImpression] = useState("");
  const [technique, setTechnique] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [radiologistName, setRadiologistName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const PAGE_SIZE = 20;

  const loadRadiologyOrders = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    try {
      let rows: any[] = [];
      const attempt1 = await supabase
        .from("hospital_diagnostic_orders")
        .select("id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, result_uploaded_at, handled_by, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, gender, date_of_birth, phone, age, address, blood_group, hmo, hmo_provider, email, genotype, marital_status, occupation, next_of_kin, next_of_kin_phone, emergency_contact, allergies))")
        .eq("hospital_id", hospitalId)
        .order("created_at", { ascending: false });
      if (!attempt1.error) {
        rows = (attempt1.data ?? []) as any[];
      } else {
        console.warn("Radiology load attempt 1 failed:", attempt1.error.message);
        const attempt2 = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
        if (!attempt2.error) {
          rows = (attempt2.data ?? []) as any[];
        } else {
          console.warn("Radiology load attempt 2 failed:", attempt2.error.message);
          const attempt3 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, order_kind, tests, test_name, status, clinical_notes, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
          if (attempt3.error) {
            toast.error("Could not load radiology orders: " + attempt3.error.message);
            setOrders([]);
            return;
          }
          rows = (attempt3.data ?? []) as any[];
        }
      }

      let encById: Record<string, any> = {};
      let patById: Record<string, any> = {};
      const encIds = [...new Set(rows.map((o: any) => o.encounter_id).filter(Boolean))];
      if (encIds.length) {
        const encRes = await supabase.from("hospital_encounters").select("id, hospital_patient_id, patient_id").in("id", encIds as any);
        (encRes.data ?? []).forEach((e: any) => { encById[e.id] = e; });
      }
      const missingPatIds = [...new Set(rows.filter((o: any) => !o.encounter?.patient && !o.patient).map((o: any) => o.hospital_patient_id || o.patient_id || o.encounter?.hospital_patient_id || encById[o.encounter_id]?.hospital_patient_id || encById[o.encounter_id]?.patient_id).filter(Boolean))];
      if (missingPatIds.length) {
        const patRes = await supabase.from("hospital_patients").select("*").in("id", missingPatIds as any);
        (patRes.data ?? []).forEach((p: any) => { patById[p.id] = p; });
      }

      const isRadiology = (o: any) => {
        const kind = String(o.order_kind || "").toLowerCase().trim();
        const name = String(o.test_name || "").toLowerCase();
        const testsText = Array.isArray(o.tests) ? o.tests.join(" ").toLowerCase() : String(o.tests || "").toLowerCase();
        const all = kind + " " + name + " " + testsText;
        if (["radiology", "imaging", "scan", "x-ray", "xray", "ultrasound", "ct", "mri", "mammogram"].includes(kind)) return true;
        if (all.includes("x-ray") || all.includes("xray") || all.includes("ultrasound") || all.includes("scan") || all.includes("mri") || all.includes("mammogram") || all.includes("imaging") || all.includes("radiology") || all.includes("ct scan") || all.includes(" doppler")) return true;
        return false;
      };

      const filtered = rows.filter(isRadiology);
      setOrders(filtered.map((o: any) => {
        const tests = o.tests || [];
        const name = tests.length ? tests.join(", ") : (o.test_name || "Radiology Study");
        const encPatId = o.encounter?.hospital_patient_id || encById[o.encounter_id]?.hospital_patient_id || encById[o.encounter_id]?.patient_id || o.hospital_patient_id || o.patient_id || null;
        const patient = o.encounter?.patient || o.patient || patById[encPatId] || null;
        return { ...o, hospital_patient_id: encPatId, patient, test_name: name, results: o.result_notes ?? o.results ?? null, result_image_url: o.result_path || o.result_image_url || null };
      }) as DiagnosticOrder[]);
    } catch (e: any) {
      toast.error("Could not load radiology orders: " + (e?.message || "Unknown error"));
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => { void loadRadiologyOrders(); }, [loadRadiologyOrders]);

  useEffect(() => {
    if (!hospitalId) return;
    let t: any = null;
    const reloadSoon = () => { if (t) clearTimeout(t); t = setTimeout(() => void loadRadiologyOrders(), 300); };
    const ch = supabase.channel("radiology-live-" + hospitalId)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: "hospital_id=eq." + hospitalId }, reloadSoon)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: "hospital_id=eq." + hospitalId }, reloadSoon)
      .subscribe();
    const onFocus = () => void loadRadiologyOrders();
    window.addEventListener("focus", onFocus);
    return () => { if (t) clearTimeout(t); window.removeEventListener("focus", onFocus); void supabase.removeChannel(ch); };
  }, [hospitalId, loadRadiologyOrders]);

  async function safeMarkEncounterForReview(encounterId: string | null) {
    if (!encounterId) return;
    const try1 = await supabase.from("hospital_encounters").update({ stage: "review", status: "awaiting_review", updated_at: new Date().toISOString() }).eq("id", encounterId).eq("hospital_id", hospitalId);
    if (try1.error) {
      const m = String(try1.error.message || "").toLowerCase();
      if (m.includes("one_open_visit") || m.includes("duplicate key") || m.includes("unique constraint")) return;
      if (m.includes("column") || m.includes("updated_at") || m.includes("does not exist")) {
        const try2 = await supabase.from("hospital_encounters").update({ stage: "review", status: "awaiting_review" }).eq("id", encounterId).eq("hospital_id", hospitalId);
        if (try2.error) console.warn("Encounter review update skipped:", try2.error.message);
        return;
      }
      console.warn("Encounter review update skipped:", try1.error.message);
    }
  }

  function openReport(order: DiagnosticOrder, edit: boolean) {
    setSelectedOrder(order);
    setEditingCompleted(edit);
    if (edit) {
      const p = parseRadReport(order.results);
      setFindings(p.findings);
      setImpression(p.impression);
      setTechnique(p.technique);
      setRecommendation(p.recommendation);
      setRadiologistName(p.radiologist);
    } else {
      setFindings("");
      setImpression("");
      setTechnique("");
      setRecommendation("");
      setRadiologistName("");
    }
    setImageFile(null);
  }

  async function handleUploadAndSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedOrder || !hospitalId) return;
    if (!findings.trim() || !impression.trim()) { toast.error("Please provide both radiological findings and clinical impression."); return; }
    setUploading(true);
    let uploadedUrl = selectedOrder.result_image_url;
    try {
      if (imageFile) {
        const parts = imageFile.name.split(".");
        const fileExt = parts[parts.length - 1];
        const fileName = hospitalId + "/" + selectedOrder.id + "-" + Date.now() + "." + fileExt;
        const uploadRes = await supabase.storage.from("hospital-diagnostics").upload(fileName, imageFile, { upsert: true });
        if (uploadRes.error) {
          console.warn("Storage bucket note:", uploadRes.error.message);
        } else {
          const pub = supabase.storage.from("hospital-diagnostics").getPublicUrl(fileName);
          uploadedUrl = pub.data.publicUrl;
        }
      }
      const radName = radiologistName.trim() || (user as any)?.email || "Radiologist";
      const reportDate = new Date().toLocaleString("en-NG");
      const pat = selectedOrder.patient;
      const formattedReport = "RADIOLOGY REPORT\nPatient: " + (pat?.full_name || "-") + " | MRN: " + (pat?.mrn || "-") + " | Gender: " + (pat?.gender || "-") + " | Age: " + calcAge(pat?.date_of_birth || null, pat?.age) + " | Phone: " + (pat?.phone || "-") + "\nStudy: " + selectedOrder.test_name + "\nOrdered: " + fmtDate(selectedOrder.created_at) + "\n\nFINDINGS:\n" + findings.trim() + "\n\nIMPRESSION:\n" + impression.trim() + "\n\nTECHNIQUE:\n" + (technique.trim() || "Standard imaging protocol") + "\n\nRECOMMENDATION:\n" + (recommendation.trim() || "Correlate clinically. Follow up as advised by referring doctor.") + "\n\nRADIOLOGIST:\n" + radName + "\n\nREPORT DATE:\n" + reportDate;
      const basePayload: any = { status: "completed", result_notes: formattedReport, result_uploaded_at: new Date().toISOString(), handled_by: user?.id ?? null };
      let updateErr: any = null;
      const try1 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload, result_path: uploadedUrl, result_image_url: uploadedUrl, updated_at: new Date().toISOString() }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId);
      if (try1.error) {
        const m = String(try1.error.message || "").toLowerCase();
        if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) {
          const try2 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId);
          updateErr = try2.error;
        } else {
          updateErr = try1.error;
        }
      }
      if (updateErr) {
        const m = String(updateErr.message || "").toLowerCase();
        if (m.includes("one_open_visit") || m.includes("duplicate key")) {
          toast.error("Duplicate visit blocked — report was NOT lost. Reloading, please try again.");
          setUploading(false);
          await loadRadiologyOrders();
          return;
        }
        toast.error(updateErr.message);
        setUploading(false);
        return;
      }
      await safeMarkEncounterForReview(selectedOrder.encounter_id);
      const updatedOrder: DiagnosticOrder = { ...selectedOrder, results: formattedReport, result_image_url: uploadedUrl || selectedOrder.result_image_url, status: "completed", updated_at: new Date().toISOString() };
      if (editingCompleted) {
        setViewOrder(updatedOrder);
        toast.success("Corrected radiology report saved and resent to doctor for review.");
      } else {
        toast.success("Radiology report sent to doctor — now in patient profile awaiting review.");
      }
      setSelectedOrder(null);
      setEditingCompleted(false);
      setFindings("");
      setImpression("");
      setTechnique("");
      setRecommendation("");
      setRadiologistName("");
      setImageFile(null);
      await loadRadiologyOrders();
      if (editingCompleted) {
        setViewOrder(updatedOrder);
      }
    } catch (err: any) {
      const m = String(err?.message || "").toLowerCase();
      if (m.includes("one_open_visit") || m.includes("duplicate key")) {
        toast.error("Duplicate visit — this patient already has an open visit. Report saved, no new visit created.");
      } else {
        toast.error(err?.message || "Failed to submit report.");
      }
    } finally {
      setUploading(false);
    }
  }

  function openPrint(order: DiagnosticOrder) {
    setTimeout(() => {
      const w = window.open("", "_blank", "width=900,height=900");
      if (!w) { toast.error("Allow popups to print"); return; }
      const p = parseRadReport(order.results);
      const pat = order.patient;
      const logoHtml = hospitalLogo ? '<img src="' + escapeHtml(hospitalLogo) + '" alt="Hospital Logo" style="height:72px;width:72px;object-fit:contain;border-radius:12px;border:2px solid #0056D2;background:#fff;padding:4px" />' : '<div style="height:72px;width:72px;border-radius:50%;background:#0056D2;color:#fff;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900">V</div>';
      const html = '<html><head><title>Radiology Report - ' + escapeHtml(pat?.full_name || "") + ' - ' + escapeHtml(order.test_name) + '</title><style>body{font-family:Arial,sans-serif;color:#111;padding:24px} .head{display:flex;align-items:center;gap:16px;border-bottom:3px solid #0056D2;padding-bottom:12px} .head h1{margin:0;color:#0056D2;font-size:26px} .head p{margin:2px 0;font-size:12px} table{width:100%;border-collapse:collapse;margin:14px 0;font-size:13px} th,td{border:1px solid #333;padding:8px;text-align:left} th{background:#0056D2;color:#fff} .sec{margin-top:16px} .sec h3{margin:0 0 6px;color:#0056D2;border-bottom:1px solid #ddd;padding-bottom:4px} .box{border:1px solid #333;padding:10px;white-space:pre-wrap;font-size:13px;line-height:1.6} .foot{margin-top:28px;display:flex;justify-content:space-between} .sig{border-top:1px solid #111;padding-top:4px;width:280px;text-align:center} @media print{button{display:none}}</style></head><body><div class="head">' + logoHtml + '<div><h1>' + escapeHtml(hospitalName) + '</h1><p>' + escapeHtml(hospitalAddress) + '</p><p>' + (hospitalPhone ? "Tel: " + escapeHtml(hospitalPhone) + " | " : "") + (hospitalEmail ? "Email: " + escapeHtml(hospitalEmail) + " | " : "") + (hospitalRc ? "RC: " + escapeHtml(hospitalRc) : "") + '</p><p><b>RADIOLOGY & IMAGING DEPARTMENT — RADIOLOGY REPORT</b></p></div></div><table><tr><th colspan="4">PATIENT INFORMATION</th></tr><tr><td><b>Patient Name</b></td><td>' + escapeHtml(pat?.full_name || "-") + '</td><td><b>MRN</b></td><td>' + escapeHtml(pat?.mrn || "-") + '</td></tr><tr><td><b>Gender</b></td><td>' + escapeHtml(pat?.gender || "-") + '</td><td><b>Age / DOB</b></td><td>' + calcAge(pat?.date_of_birth || null, pat?.age) + ' / ' + (pat?.date_of_birth ? new Date(pat.date_of_birth).toLocaleDateString("en-NG") : "-") + '</td></tr><tr><td><b>Phone</b></td><td>' + escapeHtml(pat?.phone || "-") + '</td><td><b>Blood Group</b></td><td>' + escapeHtml(pat?.blood_group || pat?.blood_type || "-") + '</td></tr><tr><td><b>HMO / Provider</b></td><td>' + escapeHtml(pat?.hmo || pat?.hmo_provider || pat?.hmo_name || "-") + '</td><td><b>Address</b></td><td>' + escapeHtml(pat?.address || "-") + '</td></tr></table><table><tr><th colspan="4">REQUEST / STUDY INFORMATION</th></tr><tr><td><b>Study Requested</b></td><td colspan="3">' + escapeHtml(order.test_name) + '</td></tr><tr><td><b>Order Kind</b></td><td>' + escapeHtml(order.order_kind) + '</td><td><b>Ordered Date</b></td><td>' + fmtDate(order.created_at) + '</td></tr><tr><td><b>Report Date</b></td><td>' + escapeHtml(p.reportDate || fmtDate(order.updated_at || order.created_at)) + '</td><td><b>Radiologist</b></td><td>' + escapeHtml(p.radiologist || "Radiologist") + '</td></tr><tr><td><b>Clinical Notes</b></td><td colspan="3">' + escapeHtml(order.clinical_notes || "-") + '</td></tr><tr><td><b>Technique</b></td><td colspan="3">' + escapeHtml(p.technique || "-") + '</td></tr></table><div class="sec"><h3>FINDINGS</h3><div class="box">' + escapeHtml(p.findings || "-") + '</div></div><div class="sec"><h3>IMPRESSION / CONCLUSION</h3><div class="box">' + escapeHtml(p.impression || "-") + '</div></div><div class="sec"><h3>RECOMMENDATION</h3><div class="box">' + escapeHtml(p.recommendation || "-") + '</div></div>' + (order.result_image_url ? '<div class="sec"><h3>SCAN IMAGE</h3><p>Image attached — see original file or view in system.</p><img src="' + escapeHtml(order.result_image_url) + '" style="max-width:100%;border:1px solid #333" /></div>' : "") + '<div class="foot"><div><p>Referring Doctor: ___________________</p></div><div class="sig"><p><b>' + escapeHtml(p.radiologist || "Radiologist") + '</b><br/>Radiologist / Radiographer<br/>Signature & Stamp<br/>' + escapeHtml(p.reportDate || fmtDate(order.updated_at || order.created_at)) + '</p></div></div><p style="text-align:center;font-size:11px;margin-top:20px">This report is for the referring doctor. Correlate clinically. — ' + escapeHtml(hospitalName) + ' • ' + escapeHtml(hospitalAddress) + '</p><button onclick="window.print()" style="padding:10px 20px;background:#0056D2;color:#fff;border:0;border-radius:8px;font-weight:bold;cursor:pointer">Print Report</button></body></html>';
      w.document.write(html);
      w.document.close();
    }, 50);
  }

  const pendingOrders = orders.filter((o) => o.status !== "completed" && o.status !== "result_ready" && o.status !== "verified");
  const completedOrders = orders.filter((o) => o.status === "completed" || o.status === "result_ready" || o.status === "verified");

  const filteredPending = pendingOrders.filter((o) => {
    const q = query.toLowerCase();
    const patName = o.patient?.full_name?.toLowerCase() || "";
    const mrn = o.patient?.mrn?.toLowerCase() || "";
    const test = o.test_name.toLowerCase();
    return patName.includes(q) || mrn.includes(q) || test.includes(q);
  });

  const filteredCompleted = completedOrders.filter((o) => {
    const q = completedQuery.trim().toLowerCase();
    const matchesQ = !q || (o.patient?.full_name?.toLowerCase() || "").includes(q) || (o.patient?.mrn?.toLowerCase() || "").includes(q) || o.test_name.toLowerCase().includes(q) || (o.patient?.phone || "").toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (completedDate) {
      const createdDay = String(o.created_at || "").slice(0, 10);
      const updatedDay = String(o.updated_at || "").slice(0, 10);
      return createdDay === completedDate || updatedDay === completedDate;
    }
    return true;
  });

  const totalCompletedPages = Math.max(1, Math.ceil(filteredCompleted.length / PAGE_SIZE));
  const safeCompletedPage = Math.min(completedPage, totalCompletedPages);
  const pagedCompleted = filteredCompleted.slice((safeCompletedPage - 1) * PAGE_SIZE, safeCompletedPage * PAGE_SIZE);
  const fromNum = filteredCompleted.length === 0 ? 0 : (safeCompletedPage - 1) * PAGE_SIZE + 1;
  const toNum = Math.min(safeCompletedPage * PAGE_SIZE, filteredCompleted.length);
  const viewParsed = viewOrder ? parseRadReport(viewOrder.results) : null;
  const viewPat = viewOrder?.patient || null;

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Radiology & Imaging Suite" referenceLayout="radiology" description="Manage imaging requests, upload scan results and issue diagnostic reports." allowed={["radiologist", "radiology_technician", "hospital_admin", "hospital_it", "doctor"]}>
      <StaffSessionBanner />
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-slate-900">Imaging Queue</h1>
            <p className="text-xs text-slate-500">All requests carry full patient information. Completed reports go to the patient profile awaiting review.</p>
          </div>
          <Button onClick={loadRadiologyOrders} variant="outline" className="bg-white text-xs font-bold gap-2 rounded-full border-slate-200">
            <RefreshCw className={loading ? "w-3.5 h-3.5 animate-spin" : "w-3.5 h-3.5"} /> Refresh Queue
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="rounded-3xl border-0 shadow-md overflow-hidden bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text- font-black uppercase tracking-widest text-white/80">Pending Requests</p>
                <p className="mt-1 text-4xl font-black">{pendingOrders.length}</p>
                <p className="text- text-white/80 mt-1">Awaiting radiologist report</p>
              </div>
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20"><Clock className="h-7 w-7" /></div>
            </CardContent>
          </Card>
          <Card className="rounded-3xl border-0 shadow-md overflow-hidden bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text- font-black uppercase tracking-widest text-white/80">Completed Reports</p>
                <p className="mt-1 text-4xl font-black">{completedOrders.length}</p>
                <p className="text- text-white/80 mt-1">Sent to doctor for review</p>
              </div>
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20"><FileCheck className="h-7 w-7" /></div>
            </CardContent>
          </Card>
          <Card className="rounded-3xl border-0 shadow-md overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text- font-black uppercase tracking-widest text-white/80">Total Imaging Queue</p>
                <p className="mt-1 text-4xl font-black">{orders.length}</p>
                <p className="text- text-white/80 mt-1">All imaging orders</p>
              </div>
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20"><ImageIcon className="h-7 w-7" /></div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={tab} onValueChange={(v) => { setTab(v); if (v === "completed") setCompletedPage(1); }} className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto">
              <TabsTrigger value="pending" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">Pending Requests ({pendingOrders.length})</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0056D2] data-[state=active]:text-white">Completed Reports ({completedOrders.length})</TabsTrigger>
            </TabsList>
            {tab === "pending" ? (
              <div className="relative max-w-sm w-full">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input placeholder="Search patient name, MRN, or scan type..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9 text-xs bg-white rounded-xl border-slate-200" />
              </div>
            ) : null}
          </div>

          <TabsContent value="pending" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2"><Clock className="h-4 w-4 text-amber-600" /> Pending Imaging Orders — Full Patient Information</CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {filteredPending.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">No pending radiology orders found.</div>
                ) : (
                  <div className="space-y-4">
                    {filteredPending.map((ord) => {
                      const p = ord.patient;
                      return (
                        <div key={ord.id} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/60 text-xs space-y-3">
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-extrabold text-slate-900 text-">{p?.full_name || "Patient record not linked"}</p>
                                <Badge className="bg-blue-50 text-[#0056D2] border-blue-100 font-bold">MRN: {p?.mrn || "-"}</Badge>
                                <Badge className="bg-amber-100 text-amber-800 border-amber-200 font-bold">Pending Scan / Report</Badge>
                              </div>
                              <p className="font-bold text-[#0056D2]">Imaging Order: {ord.test_name}</p>
                            </div>
                            <Button onClick={() => openReport(ord, false)} className="bg-[#0056D2] hover:bg-[#0056D2] text-white font-bold rounded-xl gap-2 shrink-0"><Upload className="w-4 h-4" /> Upload & Report</Button>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white rounded-xl border border-slate-200 p-3">
                            <div><p className="text- font-bold text-slate-400 uppercase">Gender</p><p className="font-bold text-slate-900">{p?.gender || "-"}</p></div>
                            <div><p className="text- font-bold text-slate-400 uppercase">Age / DOB</p><p className="font-bold text-slate-900">{calcAge(p?.date_of_birth || null, p?.age)} yrs{p?.date_of_birth ? " • " + new Date(p.date_of_birth).toLocaleDateString("en-NG") : ""}</p></div>
                            <div><p className="text- font-bold text-slate-400 uppercase">Phone</p><p className="font-bold text-slate-900">{p?.phone || "-"}</p></div>
                            <div><p className="text- font-bold text-slate-400 uppercase">Blood Group</p><p className="font-bold text-slate-900">{p?.blood_group || p?.blood_type || "-"}</p></div>
                            <div><p className="text- font-bold text-slate-400 uppercase">HMO / Provider</p><p className="font-bold text-slate-900">{p?.hmo || p?.hmo_provider || p?.hmo_name || "-"}</p></div>
                            <div><p className="text- font-bold text-slate-400 uppercase">Address</p><p className="font-bold text-slate-900">{p?.address || "-"}</p></div>
                            <div><p className="text- font-bold text-slate-400 uppercase">Ordered</p><p className="font-bold text-slate-900">{fmtDate(ord.created_at)}</p></div>
                            <div><p className="text- font-bold text-slate-400 uppercase">Patient ID</p><p className="font-mono text- text-slate-700 break-all">{ord.hospital_patient_id || "-"}</p></div>
                          </div>
                          {ord.clinical_notes ? <p className="text-slate-600 bg-amber-50 border border-amber-200 rounded-xl p-3"><span className="font-bold text-amber-900">Doctor&apos;s Clinical Notes:</span> {ord.clinical_notes}</p> : null}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Completed Reports — Tap a name to open only that patient&apos;s report</CardTitle>
                <p className="text- font-normal text-slate-500 mt-1">Search by name, MRN, phone or study. Filter by date. Showing 20 names per page.</p>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input placeholder="Search completed by patient name, MRN, phone or study..." value={completedQuery} onChange={(e) => { setCompletedQuery(e.target.value); setCompletedPage(1); }} className="pl-9 text-xs bg-white rounded-xl border-slate-200" />
                  </div>
                  <div className="relative md:w-">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input type="date" value={completedDate} onChange={(e) => { setCompletedDate(e.target.value); setCompletedPage(1); }} className="pl-9 text-xs bg-white rounded-xl border-slate-200" />
                  </div>
                  {(completedQuery || completedDate) ? <Button variant="outline" onClick={() => { setCompletedQuery(""); setCompletedDate(""); setCompletedPage(1); }} className="rounded-xl text-xs font-bold gap-1"><X className="w-3.5 h-3.5" /> Clear</Button> : null}
                </div>
                <p className="text-xs text-slate-500 font-bold">Showing {fromNum}-{toNum} of {filteredCompleted.length} completed reports • Page {safeCompletedPage} of {totalCompletedPages}</p>
                {pagedCompleted.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">No completed reports match this search / date.</div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    {pagedCompleted.map((ord) => {
                      const p = ord.patient;
                      const rep = parseRadReport(ord.results);
                      return (
                        <button key={ord.id} onClick={() => setViewOrder(ord)} className="w-full text-left p-4 hover:bg-blue-50/60 flex items-center justify-between gap-3 transition-colors">
                          <div className="min-w-0">
                            <p className="font-extrabold text-slate-900 text- truncate">{p?.full_name || "Patient record not linked"} <span className="text-[#0056D2] font-bold">→ Open Report</span></p>
                            <p className="text-xs text-slate-500 truncate">MRN: {p?.mrn || "-"} • {ord.test_name} • {p?.gender || "-"} • {calcAge(p?.date_of_birth || null, p?.age)} yrs • {p?.phone || "-"}</p>
                            <p className="text- text-slate-400">Report: {rep.reportDate || fmtDate(ord.updated_at || ord.created_at)} • Ordered: {fmtDate(ord.created_at)}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <Badge className="bg-emerald-600 text-white">Completed</Badge>
                            <span className="text- font-bold text-[#0056D2]">View →</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <Button variant="outline" disabled={safeCompletedPage <= 1} onClick={() => setCompletedPage(safeCompletedPage - 1)} className="rounded-full text-xs font-bold gap-1"><ChevronLeft className="w-4 h-4" /> Previous</Button>
                  <span className="text-xs font-bold text-slate-600">Page {safeCompletedPage} of {totalCompletedPages}</span>
                  <Button variant="outline" disabled={safeCompletedPage >= totalCompletedPages} onClick={() => setCompletedPage(safeCompletedPage + 1)} className="rounded-full text-xs font-bold gap-1">Next <ChevronRight className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={Boolean(viewOrder)} onOpenChange={(open) => { if (!open) setViewOrder(null); }}>
          <DialogContent className="max-w-3xl max-h- overflow-y-auto rounded-3xl p-0">
            <div className="bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white p-5 rounded-t-3xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text- font-bold uppercase tracking-widest text-white/80">Completed Report — Single Patient</p>
                  <h2 className="text-lg font-black leading-tight">{viewPat?.full_name || "Patient record not linked"}</h2>
                  <p className="text-xs text-white/90 mt-1">MRN: {viewPat?.mrn || "-"} • {viewOrder?.test_name} • {viewPat?.gender || "-"} • {calcAge(viewPat?.date_of_birth || null, viewPat?.age)} yrs • {viewPat?.phone || "-"}</p>
                </div>
                <Badge className="bg-white text-[#0056D2] font-black shrink-0">Completed</Badge>
              </div>
            </div>
            {viewOrder && viewParsed ? (
              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-blue-50 border border-blue-100 rounded-2xl p-4">
                  <div><p className="text- font-bold text-slate-400 uppercase">Patient Name</p><p className="font-bold text-slate-900">{viewPat?.full_name || "-"}</p></div>
                  <div><p className="text- font-bold text-slate-400 uppercase">MRN</p><p className="font-bold text-slate-900">{viewPat?.mrn || "-"}</p></div>
                  <div><p className="text- font-bold text-slate-400 uppercase">Age / DOB</p><p className="font-bold text-slate-900">{calcAge(viewPat?.date_of_birth || null, viewPat?.age)} yrs{viewPat?.date_of_birth ? " • " + new Date(viewPat.date_of_birth).toLocaleDateString("en-NG") : ""}</p></div>
                  <div><p className="text- font-bold text-slate-400 uppercase">Phone</p><p className="font-bold text-slate-900">{viewPat?.phone || "-"}</p></div>
                  <div><p className="text- font-bold text-slate-400 uppercase">Blood Group</p><p className="font-bold text-slate-900">{viewPat?.blood_group || viewPat?.blood_type || "-"}</p></div>
                  <div><p className="text- font-bold text-slate-400 uppercase">HMO</p><p className="font-bold text-slate-900">{viewPat?.hmo || viewPat?.hmo_provider || viewPat?.hmo_name || "-"}</p></div>
                  <div><p className="text- font-bold text-slate-400 uppercase">Address</p><p className="font-bold text-slate-900">{viewPat?.address || "-"}</p></div>
                  <div><p className="text- font-bold text-slate-400 uppercase">Report Date</p><p className="font-bold text-slate-900">{viewParsed.reportDate || fmtDate(viewOrder.updated_at || viewOrder.created_at)}</p></div>
                </div>
                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-xs">
                    <tbody>
                      <tr><td className="p-3 border-b font-bold bg-slate-50 w-">Study Requested</td><td className="p-3 border-b font-black text-[#0056D2]">{viewOrder.test_name}</td></tr>
                      <tr><td className="p-3 border-b font-bold bg-slate-50">Ordered Date</td><td className="p-3 border-b">{fmtDate(viewOrder.created_at)}</td></tr>
                      <tr><td className="p-3 border-b font-bold bg-slate-50">Clinical Notes</td><td className="p-3 border-b">{viewOrder.clinical_notes || "-"}</td></tr>
                      <tr><td className="p-3 border-b font-bold bg-slate-50">Technique</td><td className="p-3 border-b">{viewParsed.technique || "-"}</td></tr>
                      <tr><td className="p-3 border-b font-bold bg-amber-50">Findings</td><td className="p-3 border-b whitespace-pre-wrap">{viewParsed.findings || "-"}</td></tr>
                      <tr><td className="p-3 border-b font-bold bg-blue-50">Impression</td><td className="p-3 border-b whitespace-pre-wrap font-bold">{viewParsed.impression || "-"}</td></tr>
                      <tr><td className="p-3 border-b font-bold bg-slate-50">Recommendation</td><td className="p-3 border-b whitespace-pre-wrap">{viewParsed.recommendation || "-"}</td></tr>
                      <tr><td className="p-3 font-bold bg-slate-50">Radiologist</td><td className="p-3">{viewParsed.radiologist || "-"}</td></tr>
                    </tbody>
                  </table>
                </div>
                {viewOrder.result_image_url ? <a href={viewOrder.result_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0056D2]"><Eye className="w-4 h-4" /> View Attached Scan Image</a> : null}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button onClick={() => openPrint(viewOrder)} className="bg-[#0056D2] hover:bg-[#0056D2] text-white font-bold rounded-full gap-1 text-xs"><Printer className="w-3.5 h-3.5" /> Print Report</Button>
                  <Button onClick={() => openReport(viewOrder, true)} className="bg-amber-500 hover:bg-amber-500 text-white font-bold rounded-full gap-1 text-xs"><Pencil className="w-3.5 h-3.5" /> Edit & Resend</Button>
                  <Button variant="outline" onClick={() => setViewOrder(null)} className="rounded-full text-xs font-bold">Close</Button>
                </div>
                <p className="text- text-slate-500 bg-emerald-50 border border-emerald-100 rounded-xl p-3">This report is already sent to the doctor and the patient profile awaiting review. Use Edit & Resend only if you made a mistake — it replaces the report and resends the corrected version.</p>
              </div>
            ) : null}
          </DialogContent>
        </Dialog>

        <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => { if (!open) { setSelectedOrder(null); setEditingCompleted(false); } }}>
          <DialogContent className="max-w-2xl max-h- overflow-y-auto rounded-3xl p-0">
            <div className="bg-gradient-to-r from-[#0056D2] via-blue-600 to-[#00A69C] text-white p-5 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-6 w-6" />
                <div>
                  <DialogTitle className="text-base font-black text-white">{editingCompleted ? "Edit & Resend Radiology Report" : "Issue Radiology Report & Upload Scan"}</DialogTitle>
                  <DialogDescription className="text-xs text-white/90">Patient: <span className="font-bold text-white">{selectedOrder?.patient?.full_name || "Patient record not linked"}</span> ({selectedOrder?.patient?.mrn || "-"}) • Study: <span className="font-bold text-white">{selectedOrder?.test_name}</span>{editingCompleted ? " • Correcting a sent report — saving will replace it and resend to the doctor." : ""}</DialogDescription>
                </div>
              </div>
            </div>
            <form onSubmit={handleUploadAndSubmit} className="space-y-4 text-xs p-5">
              {selectedOrder?.patient ? (
                <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div><p className="text- font-bold text-blue-600 uppercase">Patient</p><p className="font-bold text-slate-900">{selectedOrder.patient.full_name}</p></div>
                  <div><p className="text- font-bold text-blue-600 uppercase">MRN</p><p className="font-bold text-slate-900">{selectedOrder.patient.mrn}</p></div>
                  <div><p className="text- font-bold text-blue-600 uppercase">Age / Gender</p><p className="font-bold text-slate-900">{calcAge(selectedOrder.patient.date_of_birth || null, selectedOrder.patient.age)} yrs • {selectedOrder.patient.gender || "-"}</p></div>
                  <div><p className="text- font-bold text-blue-600 uppercase">Phone</p><p className="font-bold text-slate-900">{selectedOrder.patient.phone || "-"}</p></div>
                  <div><p className="text- font-bold text-blue-600 uppercase">Blood Group</p><p className="font-bold text-slate-900">{selectedOrder.patient.blood_group || selectedOrder.patient.blood_type || "-"}</p></div>
                  <div><p className="text- font-bold text-blue-600 uppercase">HMO</p><p className="font-bold text-slate-900">{selectedOrder.patient.hmo || selectedOrder.patient.hmo_provider || "-"}</p></div>
                  <div className="col-span-2"><p className="text- font-bold text-blue-600 uppercase">Address</p><p className="font-bold text-slate-900">{selectedOrder.patient.address || "-"}</p></div>
                </div>
              ) : null}
              {selectedOrder?.clinical_notes ? <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900"><span className="font-bold">Doctor&apos;s Clinical Notes:</span> {selectedOrder.clinical_notes}</div> : null}
              <div className="space-y-1.5"><Label className="font-bold text-[#0056D2]">Radiologist / Radiographer Name *</Label><Input placeholder="e.g. Dr. John Doe, Radiologist" value={radiologistName} onChange={(e) => setRadiologistName(e.target.value)} className="bg-white border-blue-200" /></div>
              <div className="space-y-1.5"><Label className="font-bold text-amber-700">Technique</Label><Input placeholder="e.g. PA Chest X-ray, 2 views / Ultrasound with 3.5MHz probe" value={technique} onChange={(e) => setTechnique(e.target.value)} className="bg-amber-50/60 border-amber-200" /></div>
              <div className="space-y-1.5"><Label className="font-bold text-violet-700">Upload Scan Image / DICOM / Plate (Optional)</Label><Input type="file" accept="image/*,application/pdf" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} className="bg-violet-50 border-violet-200 cursor-pointer text-xs" /><p className="text- text-slate-500">Attach X-Ray image, Ultrasound snapshot, MRI / CT scan file, or PDF report.{editingCompleted && selectedOrder?.result_image_url ? " Leave empty to keep the current scan image." : ""}</p></div>
              <div className="space-y-1.5"><Label className="font-bold text-[#0056D2]">Radiological Findings *</Label><Textarea required rows={4} placeholder="Detail anatomical observations, radiopacity, dimensions, masses, bone integrity..." value={findings} onChange={(e) => setFindings(e.target.value)} className="bg-blue-50/50 border-blue-200" /></div>
              <div className="space-y-1.5"><Label className="font-bold text-teal-700">Clinical Impression / Conclusion *</Label><Textarea required rows={3} placeholder="Provide final diagnosis, BIRADS score, or pathological impression..." value={impression} onChange={(e) => setImpression(e.target.value)} className="bg-teal-50/60 border-teal-200" /></div>
              <div className="space-y-1.5"><Label className="font-bold text-violet-700">Recommendation</Label><Textarea rows={2} placeholder="e.g. Correlate clinically, repeat in 2 weeks, refer to..." value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className="bg-violet-50/60 border-violet-200" /></div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="rounded-full font-bold" onClick={() => { setSelectedOrder(null); setEditingCompleted(false); }}>Cancel</Button>
                <Button type="submit" disabled={uploading} className="bg-gradient-to-r from-[#0056D2] to-[#00A69C] hover:from-[#0056D2] hover:to-[#00A69C] text-white font-bold rounded-full gap-2">{uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : editingCompleted ? <Send className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />} {uploading ? "Sending..." : editingCompleted ? "Save & Resend Corrected Report" : "Sign & Submit Report"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}
