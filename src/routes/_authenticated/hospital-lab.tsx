// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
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
import { Activity, ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Clock, ExternalLink, FileCheck, FlaskConical, Loader2, Pencil, Printer, Search, Send, Sparkles, TestTube2, TrendingUp } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

export const Route = createFileRoute("/_authenticated/hospital-lab")({
  staticData: { allowedRoles: ["lab_scientist", "lab_technician", "lab_tech", "lab_admin", "laboratory", "lab", "pathologist", "hospital_admin"] } as any,
  head: () => ({
    meta: [
      { title: "Hospital Laboratory and Pathology - D-Coramed" },
      { name: "description", content: "Hospital diagnostic worklist with structured laboratory results, reference metrics and pathologist interpretation." },
      { property: "og:title", content: "Hospital Laboratory and Pathology - D-Coramed" },
      { property: "og:description", content: "Hospital diagnostic worklist with structured laboratory results, reference metrics and pathologist interpretation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalLab,
});

type LabOrder = {
  id: string;
  hospital_id: string;
  hospital_patient_id: string;
  encounter_id: string | null;
  order_kind: string;
  tests: string[];
  test_name?: string;
  status: string;
  release_status?: string | null;
  nhis_vetting_status?: string | null;
  payer_type?: string | null;
  hmo_approval_status?: string | null;
  payment_status?: string | null;
  requires_approval?: boolean | null;
  clinical_notes: string | null;
  results: string | null;
  result_image_url: string | null;
  created_at: string;
  handled_by?: string | null;
  result_uploaded_at?: string | null;
  patient?: {
    full_name: string;
    mrn: string;
    gender?: string | null;
    date_of_birth: string | null;
    phone: string | null;
  };
};

type SendRecord = {
  id: string;
  order_id: string;
  test_name: string;
  sent_by_name: string;
  sent_by_role: string;
  sent_at: string;
  remarks?: string;
};

const PARAMETER_SECTION = "TEST PARAMETER VALUES & METRICS";
const REMARKS_SECTION = "PATHOLOGIST REMARKS & CLINICAL INTERPRETATION";
const BLUE = "#0056D2";
const TEAL = "#00A69C";

// FIXED STYLING ONLY - NO LOGIC CHANGE
// Colorful SEND button - orange -> pink -> violet, solid, high contrast
const SEND_GRADIENT = "bg-gradient-to-r from-[#FF6B00] via-[#EC4899] to-[#6D28D9] hover:from-[#EA580C] hover:via-[#DB2777] hover:to-[#5B21B6] text-white shadow-[0_8px_24px_rgba(236,72,153,0.35)] border-0";
// Colorful pending list - cycles through 6 bright themes so list is NOT just blue/white
const PENDING_COLORS = [
  { card: "border-blue-300 bg-blue-50/80 hover:border-blue-600", avatar: "from-blue-500 to-indigo-600", underline: "decoration-blue-400", chip: "bg-blue-600", link: "text-blue-700" },
  { card: "border-teal-300 bg-teal-50/80 hover:border-teal-600", avatar: "from-teal-500 to-emerald-600", underline: "decoration-teal-400", chip: "bg-teal-600", link: "text-teal-700" },
  { card: "border-violet-300 bg-violet-50/80 hover:border-violet-600", avatar: "from-violet-500 to-purple-600", underline: "decoration-violet-400", chip: "bg-violet-600", link: "text-violet-700" },
  { card: "border-amber-300 bg-amber-50/80 hover:border-amber-600", avatar: "from-amber-500 to-orange-600", underline: "decoration-amber-400", chip: "bg-amber-600", link: "text-amber-700" },
  { card: "border-pink-300 bg-pink-50/80 hover:border-pink-600", avatar: "from-pink-500 to-rose-600", underline: "decoration-pink-400", chip: "bg-pink-600", link: "text-pink-700" },
  { card: "border-cyan-300 bg-cyan-50/80 hover:border-cyan-600", avatar: "from-cyan-500 to-sky-600", underline: "decoration-cyan-400", chip: "bg-cyan-600", link: "text-cyan-700" },
];

function reportSections(report: string | null) {
  if (!report) {
    return { parameters: "", remarks: "" };
  }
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
    const parameters = parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + legacyParameters.length) : beforeRemarks;
    return { parameters: parameters.trim(), remarks: report.slice(legacyRemarksIndex + legacyRemarks.length).trim() };
  }
  return { parameters: report.trim(), remarks: "" };
}

function splitTestSections(report: string | null) {
  if (!report) {
    return [];
  }
  const text = String(report);
  if (!text.trim()) {
    return [];
  }
  const parts = text.split("=== TEST: ");
  const out: { testName: string; body: string }[] = [];
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i] || "";
    const end = part.indexOf(" ===");
    if (end < 0) {
      continue;
    }
    const testName = part.slice(0, end).trim();
    const body = part.slice(end + 4).trim();
    if (testName) {
      out.push({ testName, body });
    }
  }
  if (out.length === 0 && text.trim()) {
    out.push({ testName: "", body: text.trim() });
  }
  return out;
}

function filterSentSections(report: string | null, allowed: string[], exclude?: string) {
  const sections = splitTestSections(report);
  const kept: { testName: string; body: string }[] = [];
  for (const s of sections) {
    if (exclude && s.testName === exclude) {
      continue;
    }
    if (s.testName && allowed.length) {
      let ok = false;
      for (const t of allowed) {
        if (s.testName === t || s.testName.indexOf(t) >= 0 || t.indexOf(s.testName) >= 0) {
          ok = true;
        }
      }
      if (!ok) {
        continue;
      }
    }
    if (!s.body || !s.body.trim()) {
      continue;
    }
    kept.push(s);
  }
  const lines: string[] = [];
  for (const s of kept) {
    if (s.testName) {
      lines.push("=== TEST: " + s.testName + " ===\n" + s.body);
    } else {
      lines.push(s.body);
    }
  }
  return lines.join("\n\n");
}

function onlySentReport(order: LabOrder | null) {
  if (!order) {
    return "";
  }
  return filterSentSections(order.results || "", order.tests || []);
}

function initials(name?: string | null) {
  const parts = (name || "L").split(" ").filter(Boolean);
  const firstTwo = parts.slice(0, 2);
  let out = "";
  for (const p of firstTwo) {
    if (p[0]) {
      out += p[0].toUpperCase();
    }
  }
  return out;
}

function fmtDateTime(s?: string | null) {
  if (!s) {
    return "-";
  }
  try {
    return new Date(s).toLocaleString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "-";
  }
}

function fmtDateOnly(s?: string | null) {
  if (!s) {
    return "-";
  }
  try {
    return new Date(s).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return "-";
  }
}

function escapeHtml(s: string) {
  return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
}

function breakLines(s: string) {
  return s.split("\n").join("<br/>");
}

function HospitalLab() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const ha: any = (ctx as any)?.hospital || {};
  const hospitalName = ha?.name || ha?.hospital_name || "Hospital";
  const hospitalAddress = ha?.address || ha?.hospital_address || "";
  const hospitalPhone = ha?.phone || ha?.hospital_phone || ha?.phone_number || "";
  const hospitalEmail = ha?.email || ha?.hospital_email || "";
  const hospitalLogo = ha?.logo_url || ha?.logo || ha?.hospital_logo_url || ha?.logoUrl || "";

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
  const [pendingDetail, setPendingDetail] = useState<LabOrder | null>(null);
  const [completedDetail, setCompletedDetail] = useState<LabOrder | null>(null);
  const [completedDateFilter, setCompletedDateFilter] = useState("all");
  const [completedCustomDate, setCompletedCustomDate] = useState("");
  const [completedPage, setCompletedPage] = useState(1);
  const [pendingPage, setPendingPage] = useState(1);
  const PAGE_SIZE = 10;

  function sentTestsOf(order: LabOrder | null): string[] {
    if (!order || !order.results) {
      return [];
    }
    const sections = splitTestSections(order.results);
    const out: string[] = [];
    for (const s of sections) {
      if (s.testName) {
        out.push(s.testName);
      }
    }
    return out;
  }

  const myName = myProfile?.full_name || (user as any)?.user_metadata?.full_name || (user as any)?.email || "Lab Staff";
  const myRole = myProfile?.role || myProfile?.job_title || myProfile?.department || "Lab Scientist";

  useEffect(() => {
    if (!user?.id) {
      return;
    }
    (async () => {
      try {
        const { data } = await supabase.from("profiles").select("id, full_name, role, job_title, department, email").eq("id", user.id).single();
        if (data) {
          setMyProfile(data);
        }
      } catch {}
    })();
  }, [user?.id]);

  const loadSendHistory = useCallback(async (list: LabOrder[]) => {
    if (!hospitalId) {
      return;
    }
    try {
      const res: any = await supabase.from("hospital_lab_send_history").select("id, order_id, test_name, sent_by_name, sent_by_role, sent_at, remarks").eq("hospital_id", hospitalId).order("sent_at", { ascending: false }).limit(500);
      if (!res.error && res.data) {
        const map: Record<string, SendRecord[]> = {};
        for (const r of res.data as any[]) {
          if (!map[r.order_id]) {
            map[r.order_id] = [];
          }
          map[r.order_id].push({
            id: String(r.id),
            order_id: r.order_id,
            test_name: r.test_name || "Result",
            sent_by_name: r.sent_by_name || "Lab Staff",
            sent_by_role: r.sent_by_role || "",
            sent_at: r.sent_at,
            remarks: r.remarks || "",
          });
        }
        setSendHistory(map);
        return;
      }
    } catch {}
    const map: Record<string, SendRecord[]> = {};
    for (const o of list) {
      const arr: SendRecord[] = [];
      if (o.handled_by) {
        arr.push({ id: "fallback-" + o.id, order_id: o.id, test_name: (o.tests || []).join(", ") || "Result", sent_by_name: staffNames[o.handled_by] || "Lab Staff", sent_by_role: staffRoles[o.handled_by] || "", sent_at: (o as any).result_uploaded_at || o.created_at, remarks: "" });
      } else if (o.status === "completed" && o.results) {
        arr.push({ id: "fallback2-" + o.id, order_id: o.id, test_name: (o.tests || []).join(", ") || "Result", sent_by_name: "Lab Staff", sent_by_role: "", sent_at: (o as any).result_uploaded_at || o.created_at, remarks: "" });
      }
      if (arr.length) {
        map[o.id] = arr;
      }
    }
    setSendHistory(map);
  }, [hospitalId, staffNames, staffRoles]);

  const loadLabOrders = useCallback(async () => {
    if (!hospitalId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let rows: any[] = [];
      const attempt1 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, handled_by, result_uploaded_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, date_of_birth, phone))").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
      if (!attempt1.error) {
        rows = (attempt1.data ?? []) as any[];
      } else {
        const attempt2 = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
        if (!attempt2.error) {
          rows = (attempt2.data ?? []) as any[];
        } else {
          const attempt3 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, order_kind, tests, test_name, status, clinical_notes, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
          if (attempt3.error) {
            toast.error("Could not load laboratory orders: " + attempt3.error.message);
            setOrders([]);
            return;
          }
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
          (encs ?? []).forEach((e: any) => {
            encById[e.id] = e;
          });
          const patIds = [...new Set([...rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean), ...(encs ?? []).map((e: any) => e.hospital_patient_id).filter(Boolean)])];
          if (patIds.length) {
            const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds as any);
            (pats ?? []).forEach((p: any) => {
              patById[p.id] = p;
            });
          }
        } else {
          const patIds = [...new Set(rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean))];
          if (patIds.length) {
            const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, date_of_birth, phone").in("id", patIds as any);
            (pats ?? []).forEach((p: any) => {
              patById[p.id] = p;
            });
          }
        }
      }

      const isLab = (o: any) => {
        const kind = String(o.order_kind || "").toLowerCase().trim();
        if (kind === "lab" || kind === "laboratory" || kind === "pathology" || kind === "blood" || kind === "test") {
          return true;
        }
        if (kind === "radiology" || kind === "imaging" || kind === "scan" || kind === "x-ray" || kind === "xray" || kind === "ultrasound" || kind === "ct" || kind === "mri" || kind === "mammogram") {
          return false;
        }
        const testsText = (Array.isArray(o.tests) ? o.tests.join(" ") : String(o.tests || "")) + " " + String(o.test_name || "") + " " + String(o.service || "");
        const lower = testsText.toLowerCase();
        if (lower.includes("x-ray") || lower.includes("xray") || lower.includes("ultrasound") || lower.includes("scan") || lower.includes("mri") || lower.includes("mammogram") || lower.includes("radiology") || lower.includes("imaging") || lower.includes("ct scan") || lower.includes(" doppler")) {
          return false;
        }
        return true;
      };

      const isAllowed = (o: any) => {
        const vet = String(o.nhis_vetting_status || "").toLowerCase();
        const st = String(o.status || "").toLowerCase();
        const rel = String(o.release_status || "").toLowerCase();
        const hmoApp = String(o.hmo_approval_status || "").toLowerCase();
        const pay = String(o.payment_status || "").toLowerCase();
        const isInsuranceApproved = vet === "approved" || st === "approved" || hmoApp === "approved";
        if (isInsuranceApproved) {
          return true;
        }
        if (rel === "released" || rel === "vetted") {
          return true;
        }
        if (vet === "rejected") {
          return false;
        }
        if (o.requires_approval === true) {
          return pay === "approved" || pay === "paid";
        }
        if (o.release_status) {
          return false;
        }
        return true;
      };

      const filtered = rows.filter(isLab).filter(isAllowed);
      const mapped = filtered.map((order: any) => {
        const encPatId = order.encounter?.hospital_patient_id || encById[order.encounter_id]?.hospital_patient_id || order.hospital_patient_id || order.patient_id || null;
        const patient = order.encounter?.patient || order.patient || patById[encPatId] || patById[order.hospital_patient_id] || null;
        return {
          ...order,
          hospital_patient_id: encPatId,
          patient,
          tests: order.tests ?? [],
          test_name: (order.tests ?? []).join(", ") || order.test_name || "",
          results: order.result_notes ?? order.results ?? null,
          result_image_url: order.result_path || order.result_image_url || null,
        };
      }) as LabOrder[];

      setOrders(mapped);

      const ids = [...new Set(mapped.map((o) => o.handled_by).filter(Boolean))] as string[];
      if (ids.length) {
        try {
          const { data: profs } = await supabase.from("profiles").select("id, full_name, role, job_title").in("id", ids as any);
          if (profs) {
            const names: Record<string, string> = {};
            const roles: Record<string, string> = {};
            for (const p of profs as any[]) {
              names[p.id] = p.full_name || "Lab Staff";
              roles[p.id] = p.role || p.job_title || "";
            }
            setStaffNames((prev) => ({ ...prev, ...names }));
            setStaffRoles((prev) => ({ ...prev, ...roles }));
          }
        } catch {}
      }

      await loadSendHistory(mapped);
      setPendingDetail((prev) => (prev ? (mapped.find((m) => m.id === prev.id) || prev) : null));
      setCompletedDetail((prev) => (prev ? (mapped.find((m) => m.id === prev.id) || prev) : null));
    } catch (e: any) {
      toast.error("Could not load laboratory orders: " + (e?.message || "Unknown error"));
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [hospitalId, loadSendHistory]);

  useEffect(() => {
    void loadLabOrders();
  }, [loadLabOrders]);

  useEffect(() => {
    if (!hospitalId) {
      return;
    }
    let t: any = null;
    const reloadSoon = () => {
      if (t) {
        clearTimeout(t);
      }
      t = setTimeout(() => void loadLabOrders(), 300);
    };
    const ch = supabase.channel("lab-live-" + hospitalId).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: "hospital_id=eq." + hospitalId }, reloadSoon).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: "hospital_id=eq." + hospitalId }, reloadSoon).subscribe();
    const onFocus = () => void loadLabOrders();
    window.addEventListener("focus", onFocus);
    return () => {
      if (t) {
        clearTimeout(t);
      }
      window.removeEventListener("focus", onFocus);
      void supabase.removeChannel(ch);
    };
  }, [hospitalId, loadLabOrders]);

  function openOrder(order: LabOrder, editCompleted: boolean, singleTest?: string) {
    setSelectedTest(editCompleted && !singleTest ? null : (singleTest ?? null));
    setSelectedOrder(order);
    setEditingCompleted(editCompleted);
    setEditInstance((instance) => instance + 1);
    if (editCompleted && singleTest) {
      const found = splitTestSections(order.results).find((s) => s.testName === singleTest);
      const sec = reportSections(found ? found.body : "");
      setLabValues(sec.parameters);
      setPathologistRemarks(sec.remarks);
    } else if (editCompleted) {
      const sec = reportSections(order.results);
      setLabValues(sec.parameters);
      setPathologistRemarks(sec.remarks);
    } else {
      setLabValues("");
      setPathologistRemarks("");
    }
    setParametersComplete(false);
    setReportFile(null);
  }

  function closeEditor() {
    if (uploading) {
      return;
    }
    setSelectedOrder(null);
    setEditingCompleted(false);
  }

  async function handleUploadAndSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) {
      return;
    }
    if (!selectedOrder || !hospitalId) {
      return;
    }
    setUploading(true);
    let uploadedUrl = selectedOrder.result_image_url;
    try {
      if (reportFile) {
        const extension = reportFile.name.split(".").pop() || "file";
        const fileName = "lab-" + hospitalId + "/" + selectedOrder.id + "-" + Date.now() + "." + extension;
        const { error: uploadError } = await supabase.storage.from("hospital-diagnostics").upload(fileName, reportFile, { upsert: true });
        if (uploadError) {
          throw uploadError;
        }
        const { data } = supabase.storage.from("hospital-diagnostics").getPublicUrl(fileName);
        uploadedUrl = data.publicUrl;
      }
      const thisTest = selectedTest ?? selectedOrder.tests.join(", ");
      const alreadySent = editingCompleted && !selectedTest ? [] : sentTestsOf(selectedOrder);
      const footer = "\n\nPREPARED AND SENT BY: " + myName + " (" + myRole + ") on " + new Date().toLocaleString("en-NG");
      const safeValues = labValues.trim() ? labValues.trim() : "No values entered - see remarks.";
      const thisSection = "=== TEST: " + thisTest + " ===\n" + PARAMETER_SECTION + "\n" + safeValues + "\n\n" + REMARKS_SECTION + "\n" + pathologistRemarks.trim() + footer;
      const cleaned = filterSentSections((selectedOrder.results ?? "").trim(), selectedOrder.tests, thisTest);
      let report = thisSection;
      if (cleaned) {
        report = cleaned + "\n\n" + thisSection;
      }
      const sentAfter = Array.from(new Set([...alreadySent, thisTest]));
      const allSent = editingCompleted && !selectedTest ? true : (editingCompleted ? selectedOrder.tests.every((tt) => sentAfter.includes(tt)) : selectedOrder.tests.every((tt) => sentAfter.includes(tt)));
      const basePayload: any = { status: allSent ? "completed" : "in_progress", result_notes: report, result_uploaded_at: new Date().toISOString(), handled_by: user?.id ?? null };
      let updateError: any = null;
      const try1 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload, result_path: uploadedUrl, result_image_url: uploadedUrl, updated_at: new Date().toISOString() }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
      if (try1.error) {
        const m = String(try1.error.message || "").toLowerCase();
        if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) {
          const try2 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
          updateError = try2.error;
        } else {
          updateError = try1.error;
        }
      }
      if (updateError) {
        const dupMsg = String((updateError as any)?.message || "").toLowerCase();
        if (dupMsg.includes("one_open_visit_per_patient") || dupMsg.includes("duplicate key")) {
          toast.success("Result already sent - Doctor already has this patient open. No need to send again.");
          setSelectedOrder(null);
          setEditingCompleted(false);
          await loadLabOrders();
          return;
        }
        throw updateError;
      }
      try {
        await supabase.from("hospital_lab_send_history").insert({ hospital_id: hospitalId, order_id: selectedOrder.id, encounter_id: selectedOrder.encounter_id, hospital_patient_id: selectedOrder.hospital_patient_id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_by_id: user?.id ?? null, sent_at: new Date().toISOString(), remarks: pathologistRemarks.trim() || null });
      } catch {}
      const rec: SendRecord = { id: "local-" + Date.now(), order_id: selectedOrder.id, test_name: thisTest, sent_by_name: myName, sent_by_role: myRole, sent_at: new Date().toISOString(), remarks: pathologistRemarks.trim() };
      setSendHistory((prev) => ({ ...prev, [selectedOrder.id]: [rec, ...(prev[selectedOrder.id] || [])] }));
      if (allSent && selectedOrder.encounter_id) {
        const { error: encError } = await supabase.from("hospital_encounters").update({ stage: "review", status: "waiting_for_review" }).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
        if (encError) {
          const em = String(encError.message || "").toLowerCase();
          if (!(em.includes("one_open_visit_per_patient") || em.includes("duplicate key"))) {
            toast.error("Result saved but encounter not moved to review: " + encError.message);
          }
        }
      }
      if (allSent) {
        toast.success(editingCompleted ? "Corrected report saved and RE-SENT TO DOCTOR." : "Result SENT TO DOCTOR - order completed, doctor can now review.");
      } else {
        toast.success("Result for " + thisTest + " SENT TO DOCTOR (" + sentAfter.length + "/" + selectedOrder.tests.length + "). " + (selectedOrder.tests.length - sentAfter.length) + " test(s) remaining.");
      }
      setSelectedOrder(null);
      setEditingCompleted(false);
      await loadLabOrders();
    } catch (error) {
      const em = String((error as any)?.message || error || "").toLowerCase();
      if (em.includes("one_open_visit_per_patient") || em.includes("duplicate key")) {
        toast.success("Result already sent - Doctor already has this patient open.");
        setSelectedOrder(null);
        setEditingCompleted(false);
        await loadLabOrders();
      } else {
        toast.error(labReportError(error));
      }
    } finally {
      setUploading(false);
    }
  }

  function preparerNameFor(order: LabOrder) {
    const hist = sendHistory[order.id];
    if (hist && hist.length) {
      return hist[0].sent_by_name + (hist[0].sent_by_role ? " (" + hist[0].sent_by_role + ")" : "");
    }
    if (order.handled_by && staffNames[order.handled_by]) {
      return staffNames[order.handled_by] + (staffRoles[order.handled_by] ? " (" + staffRoles[order.handled_by] + ")" : "");
    }
    if (order.handled_by === user?.id) {
      return myName + " (" + myRole + ")";
    }
    return "Lab Staff";
  }

  function printOrder(order: LabOrder) {
    const sentOnly = onlySentReport(order);
    const sections = reportSections(sentOnly);
    const hist = sendHistory[order.id] || [];
    const preparer = preparerNameFor(order);
    const logoHtml = hospitalLogo ? '<img src="' + hospitalLogo + '" style="height:64px;width:64px;object-fit:contain;border-radius:8px;" />' : '<div style="width:64px;height:64px;background:#0056D2;color:#fff;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;">H</div>';
    let histHtml = "";
    if (hist.length) {
      for (const h of hist) {
        histHtml += "<tr><td style='padding:6px;border:1px solid #ddd;'>" + h.test_name + "</td><td style='padding:6px;border:1px solid #ddd;'>" + h.sent_by_name + (h.sent_by_role ? " (" + h.sent_by_role + ")" : "") + "</td><td style='padding:6px;border:1px solid #ddd;'>" + fmtDateTime(h.sent_at) + "</td></tr>";
      }
    } else {
      histHtml = "<tr><td colspan='3' style='padding:8px;border:1px solid #ddd;'>" + preparer + " - " + fmtDateTime((order as any).result_uploaded_at || order.created_at) + "</td></tr>";
    }
    const lines: string[] = [];
    lines.push("<!DOCTYPE html><html><head><title>Lab Result - " + (order.patient?.full_name || "Patient") + "</title>");
    lines.push("<style>body{font-family:Arial,sans-serif;padding:24px;color:#111} .head{display:flex;gap:16px;align-items:center;border-bottom:4px solid #0056D2;padding-bottom:12px} .blue{color:#0056D2} table{width:100%;border-collapse:collapse;margin-top:12px} th{background:#0056D2;color:#fff;padding:8px;text-align:left} td{padding:6px;border:1px solid #ddd} .box{border:2px solid #0056D2;border-radius:12px;padding:14px;margin-top:12px} .footer{margin-top:24px;display:flex;justify-content:space-between;border-top:2px solid #0056D2;padding-top:12px} @media print{.noprint{display:none}}</style></head><body>");
    lines.push("<button class='noprint' onclick='window.print()' style='background:#0056D2;color:#fff;border:none;padding:10px 18px;border-radius:999px;font-weight:900;cursor:pointer;'>Print / Save PDF</button>");
    lines.push("<div class='head'>" + logoHtml + "<div><h1 style='margin:0;font-size:26px;'>" + hospitalName + "</h1>");
    lines.push("<p style='margin:2px 0;color:#444;'>" + hospitalAddress + (hospitalPhone ? " - Tel: " + hospitalPhone : "") + (hospitalEmail ? " - " + hospitalEmail : "") + "</p>");
    lines.push("<p style='margin:2px 0;font-weight:900;color:#0056D2;'>LABORATORY RESULT</p></div></div>");
    lines.push("<div class='box'><b>Patient:</b> " + (order.patient?.full_name || "-") + " | <b>MRN:</b> " + (order.patient?.mrn || "-") + " | <b>Phone:</b> " + (order.patient?.phone || "-") + " | <b>DOB:</b> " + fmtDateOnly(order.patient?.date_of_birth) + "<br/><b>Tests:</b> " + (order.tests || []).join(", ") + "<br/><b>Requested:</b> " + fmtDateTime(order.created_at) + " | <b>Reported:</b> " + fmtDateTime((order as any).result_uploaded_at || order.created_at) + "<br/><b>Clinical notes:</b> " + (order.clinical_notes || "-") + "</div>");
    lines.push("<h3 class='blue'>TEST PARAMETER VALUES AND METRICS - SENT RESULT ONLY</h3>");
    lines.push("<pre style='white-space:pre-wrap;background:#F0F7FF;border:1px solid #BFD9FF;border-radius:10px;padding:14px;font-size:14px;line-height:1.6;'>" + escapeHtml(sections.parameters || sentOnly || "No values recorded") + "</pre>");
    lines.push("<h3 class='blue'>PATHOLOGIST REMARKS AND CLINICAL INTERPRETATION</h3><div style='background:#FFFDF0;border:1px solid #F5D67A;border-radius:10px;padding:14px;'>" + breakLines(escapeHtml(sections.remarks || "No remarks")) + "</div>");
    if (order.result_image_url) {
      lines.push("<p><a href='" + order.result_image_url + "' target='_blank'>View attached report</a></p>");
    }
    lines.push("<h3 class='blue'>SEND HISTORY - WHO PREPARED / SENT THIS RESULT</h3><table><tr><th>Test</th><th>Prepared and Sent By (Staff Profile Name)</th><th>Date / Time Sent</th></tr>" + histHtml + "</table>");
    lines.push("<div class='footer'><div><b>Prepared / Worked on sample by:</b><br/><span style='font-size:18px;font-weight:900;'>" + preparer + "</span><br/><span style='color:#555;'>Lab Scientist</span><br/><br/>Signature: ___________________</div><div><b>Hospital:</b><br/>" + hospitalName + "<br/>" + hospitalAddress + "<br/>" + (hospitalPhone || "") + "</div></div>");
    lines.push("<p style='text-align:center;color:#777;font-size:12px;margin-top:16px;'>This result was generated from " + hospitalName + " Laboratory. Verify with hospital stamp.</p></body></html>");
    const html = lines.join("");
    const w = window.open("", "_blank");
    if (!w) {
      toast.error("Popup blocked - allow popups to print");
      return;
    }
    w.document.write(html);
    w.document.close();
    w.focus();
  }

  const pendingOrders = orders.filter((o) => o.status !== "completed");
  const completedOrders = orders.filter((o) => o.status === "completed");
  const pendingSent = pendingDetail ? sentTestsOf(pendingDetail) : [];
  const completedSentOnly = completedDetail ? onlySentReport(completedDetail) : "";
  const completedSections = reportSections(completedSentOnly);
  const pendingSentOnly = pendingDetail ? onlySentReport(pendingDetail) : "";

  function filteredBySearch(list: LabOrder[]) {
    const term = query.trim().toLowerCase();
    if (!term) {
      return list;
    }
    return list.filter((o) => (o.patient?.full_name || "").toLowerCase().includes(term) || (o.patient?.mrn || "").toLowerCase().includes(term) || o.tests.join(" ").toLowerCase().includes(term));
  }

  const completedFiltered = useMemo(() => {
    let list = filteredBySearch(completedOrders);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yest = new Date(today);
    yest.setDate(yest.getDate() - 1);
    const d7 = new Date(today);
    d7.setDate(d7.getDate() - 7);
    const d30 = new Date(today);
    d30.setDate(d30.getDate() - 30);
    if (completedDateFilter === "today") {
      list = list.filter((o) => new Date(o.created_at) >= today);
    } else if (completedDateFilter === "yesterday") {
      list = list.filter((o) => {
        const d = new Date(o.created_at);
        return d >= yest && d < today;
      });
    } else if (completedDateFilter === "7days") {
      list = list.filter((o) => new Date(o.created_at) >= d7);
    } else if (completedDateFilter === "30days") {
      list = list.filter((o) => new Date(o.created_at) >= d30);
    } else if (completedDateFilter === "custom" && completedCustomDate) {
      list = list.filter((o) => String(o.created_at || "").slice(0, 10) === completedCustomDate);
    }
    return list;
  }, [completedOrders, query, completedDateFilter, completedCustomDate]);

  const pendingFiltered = useMemo(() => filteredBySearch(pendingOrders), [pendingOrders, query]);
  const completedTotalPages = Math.max(1, Math.ceil(completedFiltered.length / PAGE_SIZE));
  const completedSafePage = Math.min(completedPage, completedTotalPages);
  const completedPageItems = completedFiltered.slice((completedSafePage - 1) * PAGE_SIZE, completedSafePage * PAGE_SIZE);
  const pendingTotalPages = Math.max(1, Math.ceil(pendingFiltered.length / PAGE_SIZE));
  const pendingSafePage = Math.min(pendingPage, pendingTotalPages);
  const pendingPageItems = pendingFiltered.slice((pendingSafePage - 1) * PAGE_SIZE, pendingSafePage * PAGE_SIZE);

  useEffect(() => {
    setCompletedPage(1);
  }, [query, completedDateFilter, completedCustomDate]);

  useEffect(() => {
    setPendingPage(1);
  }, [query]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = useMemo(() => orders.filter((o) => String(o.created_at || "").slice(0, 10) === todayStr), [orders, todayStr]);
  const inProgress = useMemo(() => orders.filter((o) => o.status === "in_progress"), [orders]);

  const trend = useMemo(() => {
    const out: { label: string; total: number; completed: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const day = orders.filter((o) => String(o.created_at || "").slice(0, 10) === key);
      out.push({ label: d.toLocaleDateString("en-NG", { weekday: "short" }), total: day.length, completed: day.filter((x) => x.status === "completed").length });
    }
    return out;
  }, [orders]);

  const maxTrend = Math.max(1, ...trend.map((t) => t.total));

  const byTest = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of orders) {
      for (const t of o.tests) {
        m.set(t, (m.get(t) || 0) + 1);
      }
    }
    const total = Math.max(1, [...m.values()].reduce((a, b) => a + b, 0));
    return [...m.entries()].map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [orders]);

  const completionPct = orders.length ? Math.round((completedOrders.length / orders.length) * 100) : 0;

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Laboratory and Pathology Suite" description="Manage laboratory requisitions, capture structured parameter results, attach reports, and publish findings." allowed={["lab_scientist", "lab_technician", "lab_tech", "lab_admin", "laboratory", "lab", "pathologist", "hospital_admin"]}>
      <StaffSessionBanner />
      <div className="space-y-6 bg-gradient-to-br from-[#EEF4FF] via-[#FDF4FF] to-[#E6FFFB] rounded-[28px] p-4 sm:p-6">
        <div className="relative overflow-hidden rounded-3xl p-6 shadow-lg bg-gradient-to-r from-[#0056D2] via-[#6D28D9] to-[#00A69C] text-white">
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-3 py-1 text-[11px] font-black tracking-wider">
                <Sparkles className="w-4 h-4" /> LAB - TESTS - DOCTOR REVIEW
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-3">Laboratory and Pathology</h1>
              <p className="text-white/90 text-xs mt-1">Lab results, parameters and doctor review - all in one place. Tap a name to open only that patient.</p>
            </div>
            <div className="flex gap-2 shrink-0 flex-wrap">
              <Button type="button" onClick={() => { if (window.history.length > 1) window.history.back(); else window.location.href = "/hospital"; }} variant="outline" className="bg-white text-slate-900 border-white text-xs font-black gap-2 rounded-full shrink-0">
                <ArrowLeft className="w-3.5 h-3.5" /> Go Back
              </Button>
              <Button onClick={() => void loadLabOrders()} variant="outline" className="bg-white text-[#0056D2] border-white text-xs font-black gap-2 rounded-full shrink-0">
                <Clock className="w-3.5 h-3.5" /> Refresh
              </Button>
            </div>
          </div>
        </div>

        <Tabs value={tab} onValueChange={(v) => { setTab(v); setPendingDetail(null); setCompletedDetail(null); }} className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <TabsList className="h-auto rounded-2xl border bg-white p-1.5 flex flex-wrap shadow-sm">
              <TabsTrigger value="dashboard" className="rounded-xl cursor-pointer">Dashboard</TabsTrigger>
              <TabsTrigger value="pending" className="rounded-xl cursor-pointer">Pending ({pendingOrders.length})</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-xl cursor-pointer">Completed ({completedOrders.length})</TabsTrigger>
            </TabsList>
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patient, MRN, or test" className="rounded-xl bg-white pl-9" />
            </div>
          </div>

          <TabsContent value="dashboard" className="mt-0 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard title="Samples Today" value={todayOrders.length} icon={<TestTube2 className="h-6 w-6" />} tone="blue" hint="Open pending queue" onClick={() => setTab("pending")} />
              <MetricCard title="Pending lab tests" value={pendingOrders.length} icon={<Clock className="h-6 w-6" />} tone="amber" hint="Open pending queue" onClick={() => setTab("pending")} />
              <MetricCard title="In Progress" value={inProgress.length} icon={<FlaskConical className="h-6 w-6" />} tone="violet" hint="Open pending queue" onClick={() => setTab("pending")} />
              <MetricCard title="Completed results" value={completedOrders.length} icon={<FileCheck className="h-6 w-6" />} tone="teal" hint="Open completed" onClick={() => setTab("completed")} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="rounded-3xl border-0 bg-white shadow-lg overflow-hidden cursor-pointer" onClick={() => setTab("pending")}>
                <div className="bg-gradient-to-r from-[#0056D2] to-[#00A69C] text-white px-5 py-4">
                  <CardTitle className="text-sm font-black flex gap-2 items-center text-white"><TrendingUp className="h-4 w-4" /> Throughput - Last 7 Days</CardTitle>
                </div>
                <CardContent className="pt-4">
                  <div className="flex items-end gap-2">
                    {trend.map((t) => (
                      <div key={t.label} className="flex-1 flex flex-col items-center gap-1">
                        <span className="font-bold">{t.completed}/{t.total}</span>
                        <div className="w-full rounded-t-lg" style={{ height: Math.max(8, (t.total / maxTrend) * 90) + "px", background: t.completed === t.total && t.total > 0 ? TEAL : BLUE, opacity: t.total === 0 ? 0.25 : 1 }} />
                        <span className="text-gray-500">{t.label}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-0 bg-white shadow-lg overflow-hidden cursor-pointer" onClick={() => setTab("pending")}>
                <div className="bg-gradient-to-r from-[#6D28D9] to-[#EC4899] text-white px-5 py-4">
                  <CardTitle className="text-sm font-black text-white">Test Volume by Test</CardTitle>
                </div>
                <CardContent className="space-y-2 pt-4">
                  {byTest.length === 0 && <p className="text-xs text-gray-500">No lab orders yet.</p>}
                  {byTest.map((d) => (
                    <div key={d.name}>
                      <div className="flex justify-between text-xs"><span className="break-words mr-2 font-bold text-slate-900">{d.name}</span><b>{d.count} - {d.pct}%</b></div>
                      <div className="h-2.5 bg-[#eef2f2] rounded-full overflow-hidden mt-1"><div className="h-full rounded-full" style={{ width: d.pct + "%", background: BLUE }} /></div>
                    </div>
                  ))}
                  <div className="flex justify-between text-xs font-bold border-t pt-2"><span>Completion Rate</span><span>{completionPct}%</span></div>
                </CardContent>
              </Card>
            </div>

            <Card className="rounded-3xl border-0 bg-white shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-5 py-4">
                <CardTitle className="text-[15px] font-black text-white">Recent Pending - Tap a name to open only that patient</CardTitle>
              </div>
              <CardContent className="space-y-3 pt-4">
                {pendingOrders.slice(0, 5).length === 0 && <p className="text-sm font-bold text-slate-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3">Nothing pending. All results sent.</p>}
                {pendingOrders.slice(0, 5).map((o, idx) => {
                  const c = PENDING_COLORS[idx % PENDING_COLORS.length];
                  return (
                  <button key={o.id} onClick={() => { setPendingDetail(o); setTab("pending"); }} className={"w-full text-left flex justify-between gap-3 border-2 rounded-2xl p-4 items-center shadow-sm hover:shadow-md transition " + c.card}>
                    <div className="min-w-0 flex items-center gap-3">
                      <div className={"h-11 w-11 rounded-full bg-gradient-to-br text-white grid place-items-center font-black shrink-0 text-base " + c.avatar}>{initials(o.patient?.full_name)}</div>
                      <div className="min-w-0">
                        <b className={"block text-[15px] font-black text-slate-900 leading-snug break-words underline underline-offset-4 " + c.underline}>{o.patient?.full_name || "Patient"} - MRN: {o.patient?.mrn || "-"}</b>
                        <span className="block text-[13px] font-medium text-slate-700 mt-0.5 break-words">{o.tests.join(", ")} - {fmtDateTime(o.created_at)}</span>
                      </div>
                    </div>
                    <span className={"font-black text-[13px] text-white rounded-full px-4 py-2 shrink-0 shadow " + c.chip}>Open</span>
                  </button>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending" className="mt-0">
            {pendingDetail ? (
              <Card className="rounded-3xl border-0 bg-white shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-[#0056D2] to-[#6D28D9] text-white px-5 py-4 flex flex-wrap justify-between gap-3 items-center">
                  <div>
                    <Button variant="outline" onClick={() => setPendingDetail(null)} className="rounded-full h-9 text-xs font-black gap-1 bg-white text-[#0056D2] border-white"><ArrowLeft className="w-4 h-4" /> Go Back to Pending Names</Button>
                    <h3 className="text-lg font-black mt-3 text-white break-words">{pendingDetail.patient?.full_name} - Patient Request Only</h3>
                    <p className="text-xs text-white/85 mt-0.5">MRN: {pendingDetail.patient?.mrn || "-"} - Phone: {pendingDetail.patient?.phone || "-"} - DOB: {fmtDateOnly(pendingDetail.patient?.date_of_birth)} - Requested: {fmtDateTime(pendingDetail.created_at)}</p>
                  </div>
                  <Badge className="bg-white text-[#0056D2] font-black rounded-full">{pendingDetail.status.replaceAll("_", " ")}</Badge>
                </div>
                <CardContent className="space-y-4 pt-5">
                  <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-100 p-4">
                    <p className="text-sm font-black" style={{ color: BLUE }}>Tests for this patient only:</p>
                    <p className="text-sm mt-1">{pendingDetail.tests.join(", ") || "No tests listed"}</p>
                    {pendingDetail.clinical_notes ? <p className="text-sm text-slate-600 mt-2"><strong>Doctor notes:</strong> {pendingDetail.clinical_notes}</p> : null}
                  </div>
                  {pendingDetail.tests.map((testName, tIdx) => {
                    const isSent = pendingSent.includes(testName);
                    const cc = PENDING_COLORS[tIdx % PENDING_COLORS.length];
                    return (
                      <div key={testName} className={"flex items-center justify-between gap-3 rounded-2xl border-2 p-4 bg-white shadow-sm " + cc.card}>
                        <div>
                          <p className="font-black text-[15px] text-slate-900 break-words">{testName}</p>
                          <p className="text-[13px] font-medium text-slate-600">{isSent ? "Already sent to doctor - open in Completed to edit / resend" : "Not sent yet - tap to enter values, then tap SEND RESULT TO DOCTOR in the editor"}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {isSent ? <Badge className="bg-blue-50 text-[#0056D2] font-black rounded-full">Sent</Badge> : null}
                          <Button type="button" disabled={isSent} onClick={() => openOrder(pendingDetail, false, testName)} className={"gap-2 rounded-xl font-black text-white cursor-pointer disabled:opacity-50 shadow " + (isSent ? "bg-slate-400" : SEND_GRADIENT)}><Send className="h-4 w-4" />{isSent ? "Sent to Doctor" : "Enter Result + Send to Doctor"}</Button>
                        </div>
                      </div>
                    );
                  })}
                  <p className="text-xs text-slate-500">Only the test you send is saved. Unsent tests are not saved.</p>
                  {pendingDetail.results ? (
                    <div>
                      <p className="text-sm font-black mb-2">Already sent result (sent only):</p>
                      <pre className="whitespace-pre-wrap rounded-2xl border bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700 max-h-[220px] overflow-y-auto">{pendingSentOnly || "-"}</pre>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
                  <p className="text-sm font-bold">Pending - Page {pendingSafePage} of {pendingTotalPages} - {pendingFiltered.length} order(s)</p>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={pendingSafePage <= 1} onClick={() => setPendingPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /> Prev</Button>
                    <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={pendingSafePage >= pendingTotalPages} onClick={() => setPendingPage((p) => Math.min(pendingTotalPages, p + 1))}>Next <ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
                {loading && !pendingPageItems.length ? <Card><CardContent className="p-8 text-center text-sm font-medium text-slate-700 bg-slate-50">Loading lab orders…</CardContent></Card> : null}
                {!loading && !pendingPageItems.length ? <Card><CardContent className="p-10 text-center text-sm font-medium text-slate-700 bg-slate-50">No pending lab orders found.</CardContent></Card> : null}
                <div className="space-y-3">
                  {pendingPageItems.map((order, idx) => {
                    const c = PENDING_COLORS[idx % PENDING_COLORS.length];
                    return (
                    <button key={order.id} onClick={() => setPendingDetail(order)} className={"w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl border-2 shadow-sm hover:shadow-md transition " + c.card}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={"h-11 w-11 shrink-0 rounded-full bg-gradient-to-br text-white grid place-items-center font-black " + c.avatar}>{initials(order.patient?.full_name)}</div>
                        <div className="min-w-0">
                          <p className={"font-black text-[15px] text-slate-900 leading-snug break-words underline underline-offset-4 " + c.underline}>{order.patient?.full_name ?? "Unknown patient"}</p>
                          <p className="text-[13px] font-medium text-slate-700 mt-0.5 break-words">MRN: {order.patient?.mrn || "-"} - {order.tests.join(", ")} - {fmtDateTime(order.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="secondary" className="rounded-full font-bold bg-white/90">{order.status.replaceAll("_", " ")}</Badge>
                        <span className={"hidden sm:inline-flex items-center gap-1 text-xs font-black " + c.link}>Open Request →</span>
                      </div>
                    </button>
                    );
                  })}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-0">
            {completedDetail ? (
              <Card className="rounded-3xl border-0 bg-white shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-5 py-4 flex flex-wrap justify-between gap-3 items-center">
                  <div>
                    <Button variant="outline" onClick={() => setCompletedDetail(null)} className="rounded-full h-9 text-xs font-black gap-1 bg-white text-emerald-700 border-white"><ArrowLeft className="w-4 h-4" /> Go Back to Completed Names</Button>
                    <h3 className="text-lg font-black mt-3 text-white break-words">{completedDetail.patient?.full_name} - Completed Result Only</h3>
                    <p className="text-xs text-white/85 mt-0.5">MRN: {completedDetail.patient?.mrn || "-"} - Phone: {completedDetail.patient?.phone || "-"} - DOB: {fmtDateOnly(completedDetail.patient?.date_of_birth)} - Reported: {fmtDateTime((completedDetail as any).result_uploaded_at || completedDetail.created_at)}</p>
                  </div>
                  <Button onClick={() => printOrder(completedDetail)} className="gap-2 rounded-full font-black bg-white text-emerald-700 hover:bg-white"><Printer className="h-4 w-4" /> Print Result</Button>
                </div>
                <CardContent className="space-y-4 pt-5">
                  <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 p-4">
                    <p className="text-sm font-black text-emerald-800">Patient Information</p>
                    <p className="text-sm mt-1">{completedDetail.patient?.full_name} - MRN: {completedDetail.patient?.mrn} - Phone: {completedDetail.patient?.phone || "-"}</p>
                    <p className="text-sm mt-1"><b>Tests:</b> {completedDetail.tests.join(", ")}</p>
                    <p className="text-xs text-slate-500 mt-1">Worked on by: <b style={{ color: BLUE }}>{preparerNameFor(completedDetail)}</b> - Only sent result shown.</p>
                  </div>
                  {completedDetail.tests.map((t) => (
                    <div key={t} className="flex items-center justify-between gap-3 rounded-2xl border p-3">
                      <span className="text-sm font-bold">{t} <Badge className="bg-emerald-600 text-white ml-1 rounded-full">Sent</Badge></span>
                      <Button type="button" variant="outline" onClick={() => openOrder(completedDetail, true, t)} className="gap-2 rounded-xl border-blue-100 text-[#0056D2] hover:bg-blue-50 cursor-pointer"><Pencil className="h-4 w-4" /> Edit and Resend {t}</Button>
                    </div>
                  ))}
                  <div>
                    <h3 className="font-black text-sm mb-2" style={{ color: BLUE }}>TEST PARAMETER VALUES - SENT RESULT ONLY</h3>
                    <pre className="whitespace-pre-wrap rounded-2xl border bg-[#F0F7FF] p-4 font-mono text-xs leading-relaxed text-slate-700 max-h-[300px] overflow-y-auto">{completedSections.parameters || completedSentOnly || "No values recorded"}</pre>
                  </div>
                  <div>
                    <h3 className="font-black text-sm mb-2">PATHOLOGIST REMARKS AND CLINICAL INTERPRETATION</h3>
                    <div className="rounded-2xl bg-[#FFFDF0] border border-amber-200 p-4 text-sm whitespace-pre-wrap">{completedSections.remarks || "No remarks"}</div>
                  </div>
                  {completedDetail.result_image_url ? <a href={completedDetail.result_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0056D2] hover:underline"><ExternalLink className="h-4 w-4" /> View attached report</a> : null}
                </CardContent>
              </Card>
            ) : (
              <>
                <Card className="rounded-2xl border-2 border-blue-200 bg-blue-50/50 p-4 mb-3">
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-sm font-black flex items-center gap-1"><CalendarDays className="h-4 w-4" style={{ color: BLUE }} /> Filter Completed by Date:</span>
                    <select value={completedDateFilter} onChange={(e) => setCompletedDateFilter(e.target.value)} className="rounded-full border-2 px-3 py-2 bg-white font-bold text-sm cursor-pointer">
                      <option value="all">All dates</option>
                      <option value="today">Today</option>
                      <option value="yesterday">Yesterday</option>
                      <option value="7days">Last 7 days</option>
                      <option value="30days">Last 30 days</option>
                      <option value="custom">Pick a date...</option>
                    </select>
                    {completedDateFilter === "custom" ? <Input type="date" value={completedCustomDate} onChange={(e) => setCompletedCustomDate(e.target.value)} className="w-[160px] rounded-full bg-white" /> : null}
                    <span className="text-sm font-bold ml-auto">Page {completedSafePage} of {completedTotalPages} - {completedFiltered.length} result(s)</span>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={completedSafePage <= 1} onClick={() => setCompletedPage((p) => Math.max(1, p - 1))}><ChevronLeft className="h-4 w-4" /> Prev</Button>
                      <Button size="sm" variant="outline" className="rounded-full cursor-pointer" disabled={completedSafePage >= completedTotalPages} onClick={() => setCompletedPage((p) => Math.min(completedTotalPages, p + 1))}>Next <ChevronRight className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </Card>
                {loading && !completedPageItems.length ? <Card><CardContent className="p-8 text-center text-sm font-medium text-slate-700 bg-slate-50">Loading completed reports…</CardContent></Card> : null}
                {!loading && !completedPageItems.length ? <Card><CardContent className="p-10 text-center text-sm font-medium text-slate-700 bg-slate-50">No completed reports found.</CardContent></Card> : null}
                <div className="space-y-3">
                  {completedPageItems.map((order) => (
                    <button key={order.id} onClick={() => setCompletedDetail(order)} className="w-full text-left flex items-center justify-between gap-4 p-4 rounded-2xl border-2 border-emerald-300 bg-white hover:border-emerald-600 shadow-sm transition">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white grid place-items-center font-black">{initials(order.patient?.full_name)}</div>
                        <div className="min-w-0">
                          <p className="font-black text-[15px] text-slate-900 leading-snug break-words underline decoration-emerald-400 underline-offset-4">{order.patient?.full_name ?? "Unknown patient"}</p>
                          <p className="text-[13px] font-medium text-slate-600 mt-0.5 break-words">MRN: {order.patient?.mrn || "-"} - Phone: {order.patient?.phone || "-"} - {order.tests.join(", ")}</p>
                          <p className="text-[13px] font-medium text-slate-600">Date: {fmtDateTime((order as any).result_uploaded_at || order.created_at)} - By: {preparerNameFor(order)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className="bg-emerald-600 text-white font-bold rounded-full">Completed</Badge>
                        <span className="hidden sm:inline-flex items-center gap-1 text-xs font-black text-emerald-700">View Result</span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => { if (!open) closeEditor(); }}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] max-w-6xl max-h-[92dvh] overflow-hidden rounded-[24px] p-0 bg-white border-2 border-violet-200 flex flex-col">
          <div className="bg-gradient-to-r from-[#0056D2] via-[#6D28D9] to-[#00A69C] text-white px-5 py-5 sm:px-6 shrink-0">
            <DialogHeader className="space-y-2">
              <DialogTitle className="flex items-center gap-2 text-[17px] sm:text-lg font-black leading-snug text-white"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/25 shrink-0"><FlaskConical className="h-5 w-5" /></span><span>{editingCompleted ? "Edit and Resend Completed Report" : selectedTest ? "Enter Values and Send - " + selectedTest : "Enter Lab Values and Send to Doctor"}</span></DialogTitle>
              <DialogDescription className="text-white/95 text-[13px] leading-relaxed">Patient: <strong className="text-white">{selectedOrder?.patient?.full_name ?? "Unknown patient"}</strong> ({selectedOrder?.patient?.mrn ?? "No MRN"}) - Test: <strong className="text-white">{selectedTest ?? selectedOrder?.tests.join(", ")}</strong><br />Fill what you have - parameters are not mandatory. Only the test you send will be saved.</DialogDescription>
            </DialogHeader>
          </div>
          <form onSubmit={handleUploadAndSubmit} className="flex flex-col min-h-0 flex-1">
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
              {selectedOrder?.clinical_notes ? <div className="rounded-xl border-2 border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 leading-relaxed"><strong>Doctor instructions / notes:</strong> {selectedOrder.clinical_notes}</div> : null}
              <div className="rounded-2xl border-2 border-pink-200 bg-gradient-to-br from-orange-50 via-pink-50 to-violet-50 p-4">
                <p className="text-[14px] font-black text-slate-900">After you enter the result, tap SEND RESULT TO DOCTOR.</p>
                <p className="text-[13px] font-medium text-slate-600 mt-1 leading-relaxed">Only the test you send is saved. Other tests (e.g. Malaria parasite / Microfilaria) are NOT overwritten.</p>
                <Button type="submit" disabled={uploading} className={"mt-3 w-full gap-2 rounded-full font-black px-5 py-3 text-[15px] sm:text-base cursor-pointer disabled:opacity-50 justify-center min-h-[56px] " + SEND_GRADIENT}>{uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}{uploading ? "SENDING..." : editingCompleted ? "SAVE AND RE-SEND RESULT TO DOCTOR" : selectedTest ? "SEND " + selectedTest + " RESULT TO DOCTOR" : "SEND RESULT TO DOCTOR"}</Button>
              </div>
              <section className="rounded-2xl border-2 border-blue-100 bg-white overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 bg-gradient-to-r from-blue-50 to-violet-50 border-b border-blue-100">
                  <h2 className="text-[15px] font-black text-[#0056D2]">Test Parameters</h2>
                  <span className="text-[11px] font-black bg-white border border-blue-200 text-blue-700 rounded-full px-3 py-1">Fill each row - scroll sideways if needed</span>
                </div>
                <div className="p-3 sm:p-4">
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <div className="min-w-[760px] p-3">
                      {selectedOrder ? <HospitalLabResults key={selectedOrder.id + "-" + editInstance} tests={selectedTest ? [selectedTest] : selectedOrder.tests} initialReport={labValues} onChange={(report, complete) => { setLabValues(report); setParametersComplete(complete); }} /> : null}
                    </div>
                  </div>
                  <p className="text-[13px] font-bold text-slate-700 mt-3 leading-relaxed">{parametersComplete ? "All parameters filled - use SEND RESULT TO DOCTOR above or below." : "Fill what you have, then use SEND RESULT TO DOCTOR above or below. Parameters are not mandatory."}</p>
                </div>
              </section>
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <Label htmlFor="pathologist-remarks" className="font-black text-[14px]">Pathologist Remarks and Clinical Interpretation</Label>
                <Textarea id="pathologist-remarks" rows={4} value={pathologistRemarks} onChange={(e) => setPathologistRemarks(e.target.value)} placeholder="Add remarks (optional)" className="bg-white rounded-xl text-[14px] leading-relaxed" />
              </div>
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
                <Label htmlFor="lab-report-file" className="font-black text-[14px]">Attach laboratory document / PDF scan (optional)</Label>
                <Input id="lab-report-file" type="file" accept="image/*,application/pdf" onChange={(e) => setReportFile(e.target.files?.[0] ?? null)} className="rounded-xl" />
                {reportFile ? <p className="text-xs text-slate-500">Selected: {reportFile.name}</p> : selectedOrder?.result_image_url ? <p className="text-xs text-slate-500">Current attachment will remain unless you upload a replacement.</p> : null}
              </div>
            </div>
            <DialogFooter className="shrink-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 bg-white px-5 py-4 sm:px-6 border-t border-slate-200 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
              <Button type="button" variant="outline" disabled={uploading} onClick={closeEditor} className="rounded-full w-full sm:w-auto font-black px-6 h-12 border-2">Go Back</Button>
              <Button type="submit" disabled={uploading} className={"gap-2 rounded-full font-black px-6 py-3 text-[15px] sm:text-base cursor-pointer disabled:opacity-50 w-full sm:w-auto justify-center min-h-[52px] " + SEND_GRADIENT}>{uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}{uploading ? "SENDING..." : editingCompleted ? "SAVE AND RE-SEND RESULT TO DOCTOR" : selectedTest ? "SEND " + selectedTest + " RESULT TO DOCTOR" : "SEND RESULT TO DOCTOR"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </HospitalPortalShell>
  );
}

function MetricCard({ title, value, icon, tone, hint, onClick }: { title: string; value: number; icon: ReactNode; tone: "amber" | "teal" | "blue" | "violet"; hint: string; onClick: () => void }) {
  const grad = tone === "amber" ? "from-amber-400 via-orange-400 to-rose-400" : tone === "teal" ? "from-emerald-400 via-teal-500 to-cyan-600" : tone === "violet" ? "from-violet-500 via-purple-500 to-fuchsia-500" : "from-blue-500 via-indigo-500 to-violet-600";
  return (
    <Card onClick={onClick} className={"rounded-3xl border-0 shadow-lg bg-gradient-to-br " + grad + " text-white cursor-pointer hover:shadow-xl transition-shadow overflow-hidden"}>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-white/90">{title}</p>
          <p className="mt-1 text-3xl font-black">{value}</p>
          <p className="text-xs font-bold text-white/85 mt-1">{hint}</p>
        </div>
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/25 text-white shrink-0">{icon}</div>
      </CardContent>
    </Card>
  );
}
