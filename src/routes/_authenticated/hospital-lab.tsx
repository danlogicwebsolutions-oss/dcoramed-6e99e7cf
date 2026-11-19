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
import { CheckCircle2, Clock, ExternalLink, FileCheck, FlaskConical, Loader2, Pencil, Search, Send, TestTube2, TrendingUp } from "lucide-react";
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
  patient?: { full_name: string; mrn: string; gender: string | null; date_of_birth: string | null; phone: string | null };
};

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
    return {
      parameters: (parameterIndex >= 0 ? beforeRemarks.slice(parameterIndex + legacyParameters.length) : beforeRemarks).trim(),
      remarks: report.slice(legacyRemarksIndex + legacyRemarks.length).trim(),
    };
  }
  return { parameters: report.trim(), remarks: "" };
}

function HospitalLab() {
  const ctx = useHospital();
  const { user } = useAuth();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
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
  const sentTestsOf = (order: LabOrder | null): string[] => {
    if (!order?.results) return [];
    return Array.from(order.results.matchAll(/=== TEST: (.+?) ===/g)).map((m) => m[1].trim());
  };
  const [uploading, setUploading] = useState(false);
  const go = (to: string) => navigate({ to: to as never });

  const loadLabOrders = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      let rows: any[] = [];
      const attempt1 = await supabase
        .from("hospital_diagnostic_orders")
        .select("id, hospital_id, encounter_id, hospital_patient_id, order_kind, tests, test_name, status, release_status, nhis_vetting_status, payer_type, hmo_approval_status, payment_status, requires_approval, clinical_notes, result_notes, result_path, result_image_url, created_at, updated_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, gender, date_of_birth, phone))")
        .eq("hospital_id", hospitalId)
        .order("created_at", { ascending: false });
      if (!attempt1.error) {
        rows = (attempt1.data ?? []) as any[];
      } else {
        console.warn("Lab load attempt 1 failed:", attempt1.error.message);
        const attempt2 = await supabase.from("hospital_diagnostic_orders").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
        if (!attempt2.error) {
          rows = (attempt2.data ?? []) as any[];
        } else {
          console.warn("Lab load attempt 2 failed:", attempt2.error.message);
          const attempt3 = await supabase.from("hospital_diagnostic_orders").select("id, hospital_id, encounter_id, order_kind, tests, test_name, status, clinical_notes, result_notes, created_at, updated_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
          if (attempt3.error) {
            toast.error(`Could not load laboratory orders: ${attempt3.error.message}`);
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
          (encs ?? []).forEach((e: any) => { encById[e.id] = e; });
          const patIds = [...new Set([...rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean), ...(encs ?? []).map((e: any) => e.hospital_patient_id).filter(Boolean)])];
          if (patIds.length) {
            const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, gender, date_of_birth, phone").in("id", patIds as any);
            (pats ?? []).forEach((p: any) => { patById[p.id] = p; });
          }
        } else {
          const patIds = [...new Set(rows.map((o: any) => o.hospital_patient_id || o.patient_id).filter(Boolean))];
          if (patIds.length) {
            const { data: pats } = await supabase.from("hospital_patients").select("id, full_name, mrn, gender, date_of_birth, phone").in("id", patIds as any);
            (pats ?? []).forEach((p: any) => { patById[p.id] = p; });
          }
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
        if (o.requires_approval === true) {
          return pay === "approved" || pay === "paid";
        }
        if (o.release_status) return false;
        return true;
      };
      const filtered = rows.filter(isLab).filter(isAllowed);
      setOrders(filtered.map((order: any) => {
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
      }) as LabOrder[]);
    } catch (e: any) {
      toast.error(`Could not load laboratory orders: ${e?.message || "Unknown error"}`);
      setOrders([]);
    } finally { setLoading(false); }
  }, [hospitalId]);

  useEffect(() => { void loadLabOrders(); }, [loadLabOrders]);

  useEffect(() => {
    if (!hospitalId) return;
    let t: any = null;
    const reloadSoon = () => { if (t) clearTimeout(t); t = setTimeout(() => void loadLabOrders(), 300); };
    const ch = supabase.channel(`lab-live-${hospitalId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, reloadSoon)
      .subscribe();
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

  function closeEditor() {
    if (uploading) return;
    setSelectedOrder(null);
    setEditingCompleted(false);
  }

  async function handleUploadAndSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedOrder || !hospitalId) return;
    if (!parametersComplete || !labValues.trim()) {
      toast.error("Complete every test parameter or mark it Not performed before publishing.");
      return;
    }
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
      const thisSection = `${testHeader}\n${PARAMETER_SECTION}\n${labValues.trim()}\n\n${REMARKS_SECTION}\n${pathologistRemarks.trim()}`;
      const existing = (selectedOrder.results ?? "").trim();
      const report = editingCompleted ? thisSection : (existing ? `${existing}\n\n${thisSection}` : thisSection);
      const sentAfter = Array.from(new Set([...alreadySent, thisTest]));
      const allSent = editingCompleted || selectedOrder.tests.every((tt) => sentAfter.includes(tt));
      const basePayload: any = {
          status: allSent ? 'completed' : 'in_progress',
          result_notes: report,
          result_uploaded_at: new Date().toISOString(),
          handled_by: user?.id ?? null,
        };
      let updateError: any = null;
      const try1 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload, result_path: uploadedUrl, result_image_url: uploadedUrl, updated_at: new Date().toISOString() }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
      if (try1.error) {
        const m = String(try1.error.message || "").toLowerCase();
        if (m.includes("column") || m.includes("result_path") || m.includes("result_image_url") || m.includes("updated_at") || m.includes("does not exist") || m.includes("could not find")) {
          const try2 = await supabase.from("hospital_diagnostic_orders").update({ ...basePayload }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId).select("id").single();
          updateError = try2.error;
        } else { updateError = try1.error; }
      }
      if (updateError) throw updateError;
      if (allSent && selectedOrder.encounter_id) {
        const { error: encError } = await supabase.from("hospital_encounters").update({ stage: "review", status: "waiting_for_review" } as never).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
        if (encError) toast.error(`Result saved but encounter not moved to review: ${encError.message}`);
      }
      toast.success(allSent ? (editingCompleted ? "Corrected laboratory report saved and resent." : "Last result sent - order completed, sent to doctor review.") : `Result for ${thisTest} sent (${sentAfter.length}/${selectedOrder.tests.length}). ${selectedOrder.tests.length - sentAfter.length} test(s) remaining.`);
      setSelectedOrder(null);
      setEditingCompleted(false);
      await loadLabOrders();
    } catch (error) {
      toast.error(labReportError(error));
    } finally {
      setUploading(false);
    }
  }

  const pendingOrders = orders.filter((order) => order.status !== "completed");
  const completedOrders = orders.filter((order) => order.status === "completed");
  const visibleOrders = (tab === "pending" ? pendingOrders : tab === "completed" ? completedOrders : orders).filter((order) => {
    const term = query.trim().toLowerCase();
    return !term || order.patient?.full_name?.toLowerCase().includes(term) || order.patient?.mrn?.toLowerCase().includes(term) || order.tests.join(" ").toLowerCase().includes(term);
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayOrders = useMemo(() => orders.filter((o) => String(o.created_at || "").slice(0, 10) === todayStr), [orders, todayStr]);
  const inProgress = useMemo(() => orders.filter((o) => o.status === "in_progress"), [orders]);
  const trend = useMemo(() => {
    const out: { label: string; total: number; completed: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const day = orders.filter((o) => String(o.created_at || "").slice(0, 10) === key);
      out.push({ label: d.toLocaleDateString("en-NG", { weekday: "short" }), total: day.length, completed: day.filter((x) => x.status === "completed").length });
    }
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
        <Tabs value={tab} onValueChange={setTab} className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <TabsList className="h-auto rounded-2xl border bg-white p-1.5 flex flex-wrap">
              <TabsTrigger value="dashboard" className="rounded-xl cursor-pointer">📊 Dashboard</TabsTrigger>
              <TabsTrigger value="pending" className="rounded-xl cursor-pointer">Pending ({pendingOrders.length})</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-xl cursor-pointer">Completed ({completedOrders.length})</TabsTrigger>
            </TabsList>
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
              <Card className="rounded-2xl border-slate-200 bg-white shadow-sm cursor-pointer hover:shadow-md hover:border-blue-200 transition-shadow" onClick={() => setTab("pending")}>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-black flex gap-1 items-center"><TrendingUp className="h-4 w-4" style={{ color: BLUE }} /> Sample Throughput — Last 7 Days (Real)</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-end gap-2 h-">
                    {trend.map((t) => (
                      <div key={t.label} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text- font-bold">{t.completed}/{t.total}</span>
                        <div className="w-full rounded-t-lg" style={{ height: `${Math.max(8, (t.total / maxTrend) * 90)}px`, background: t.completed === t.total && t.total > 0 ? TEAL : BLUE, opacity: t.total === 0 ? 0.25 : 1 }} />
                        <span className="text- text-gray-500">{t.label}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text- text-gray-500 mt-2">Blue = total orders that day. Teal = all completed. Numbers = completed / total. Tap card to open Pending queue.</p>
                  <Button type="button" size="sm" className="w-full mt-3 rounded-full font-bold cursor-pointer" style={{ background: BLUE, color: "white" }} onClick={(e) => { e.stopPropagation(); setTab("pending"); }}>Work Queue →</Button>
                </CardContent>
              </Card>
              <Card className="rounded-2xl border-slate-200 bg-white shadow-sm cursor-pointer hover:shadow-md hover:border-blue-200 transition-shadow" onClick={() => setTab("pending")}>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-black">🧪 Test Volume by Test (Real)</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {byTest.length === 0 && <p className="text-xs text-gray-500">No lab orders yet.</p>}
                  {byTest.map((d) => (
                    <div key={d.name}>
                      <div className="flex justify-between text-xs"><span className="truncate mr-2">{d.name}</span><b>{d.count} • {d.pct}%</b></div>
                      <div className="h-2.5 bg-[#eef2f2] rounded-full overflow-hidden mt-1"><div className="h-full rounded-full" style={{ width: `${d.pct}%`, background: BLUE }} /></div>
                    </div>
                  ))}
                  <div className="flex justify-between text-xs font-bold border-t pt-2"><span>Completion Rate</span><span>{completionPct}%</span></div>
                  <Button type="button" size="sm" variant="outline" className="w-full rounded-full font-bold cursor-pointer" onClick={(e) => { e.stopPropagation(); setTab("completed"); }}>View Completed →</Button>
                </CardContent>
              </Card>
            </div>
            <Card className="rounded-2xl border-slate-200 bg-white shadow-sm">
              <CardHeader className="pb-2"><CardTitle className="text-sm font-black">⏳ Recent Pending — Tap to Enter Result</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {pendingOrders.slice(0, 5).length === 0 && <p className="text-xs text-gray-500 bg-emerald-50 border border-emerald-100 rounded-xl p-3">✓ Nothing pending. All results sent.</p>}
                {pendingOrders.slice(0, 5).map((o) => (
                  <div key={o.id} className="flex justify-between gap-2 border rounded-xl p-2.5 text-xs items-center">
                    <div className="min-w-0"><b className="truncate block">{o.patient?.full_name || "Patient"} • MRN: {o.patient?.mrn || "—"}</b><span className="text-gray-500">{o.tests.join(", ")}</span>{String(o.nhis_vetting_status || "").toLowerCase() === "approved" ? <span className="ml-2 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-">✓ {String(o.payer_type || "").toLowerCase().includes("nhis") ? "NHIS" : "HMO"} Approved → Lab</span> : null}</div>
                    <Button type="button" size="sm" className="rounded-full font-bold cursor-pointer shrink-0" style={{ background: BLUE, color: "white" }} onClick={() => openOrder(o, false, o.tests.find((t) => !sentTestsOf(o).includes(t)) || undefined)}>Enter Result →</Button>
                  </div>
                ))}
                {pendingOrders.length > 5 && <Button type="button" size="sm" variant="outline" className="w-full rounded-full font-bold cursor-pointer" onClick={() => setTab("pending")}>View all {pendingOrders.length} pending →</Button>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending" className="mt-0"><OrderList orders={visibleOrders} pending onOpen={openOrder} loading={loading} /></TabsContent>
          <TabsContent value="completed" className="mt-0"><OrderList orders={visibleOrders} onOpen={openOrder} loading={loading} /></TabsContent>
        </Tabs>
      </div>
      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => { if (!open) closeEditor(); }}>
        <DialogContent className="max-h- max-w-6xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-extrabold"><FlaskConical className="h-5 w-5 text-[#0056D2]" />{editingCompleted ? "Edit & Resend Completed Report" : selectedTest ? `Enter Values & Send — ${selectedTest}` : "Enter Lab Values & Sign Report"}</DialogTitle>
            <DialogDescription>
              Patient: <strong>{selectedOrder?.patient?.full_name ?? "Unknown patient"}</strong> ({selectedOrder?.patient?.mrn ?? "No MRN"}) · Test: <strong>{selectedTest ?? selectedOrder?.tests.join(", ")}</strong>
            </DialogDescription>
          </DialogHeader>
          {editingCompleted ? <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">Saving will replace the current report for this order and make the corrected version available to the doctor and patient record.</p> : null}
          <form onSubmit={handleUploadAndSubmit} className="space-y-5 pt-2">
            {selectedOrder?.clinical_notes ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"><strong>Doctor's instructions / notes:</strong> {selectedOrder.clinical_notes}</div> : null}
            <section className="space-y-3 rounded-xl border bg-white p-4">
              <h2 className="text-sm font-bold text-slate-900">Test Parameter Values & Metrics <span className="text-destructive">*</span></h2>
              {selectedOrder ? <HospitalLabResults key={`${selectedOrder.id}-${editInstance}`} tests={selectedTest ? [selectedTest] : selectedOrder.tests} initialReport={labValues} onChange={(report, complete) => { setLabValues(report); setParametersComplete(complete); }} /> : null}
              <p className="text-xs text-slate-500">Required: record every ordered parameter or explicitly mark it not performed. Confirm units, instrument and local reference intervals before verification.</p>
            </section>
            <div className="space-y-2">
              <Label htmlFor="pathologist-remarks" className="font-bold">Pathologist Remarks & Clinical Interpretation</Label>
              <Textarea id="pathologist-remarks" rows={4} value={pathologistRemarks} onChange={(event) => setPathologistRemarks(event.target.value)} placeholder="Document the professional interpretation, limitations, and recommendations relevant to the findings." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lab-report-file" className="font-bold">Attach laboratory document / PDF scan (optional)</Label>
              <Input id="lab-report-file" type="file" accept="image/*,application/pdf" onChange={(event) => setReportFile(event.target.files?.[0] ?? null)} />
              {reportFile ? <p className="text-xs text-slate-500">Selected: {reportFile.name}</p> : selectedOrder?.result_image_url ? <p className="text-xs text-slate-500">Current attachment will remain unless you upload a replacement.</p> : null}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={uploading} onClick={closeEditor}>Cancel</Button>
              <Button type="submit" disabled={uploading || !parametersComplete} className="gap-2 bg-[#00A69C] text-white hover:bg-[#00A69C]">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : editingCompleted ? <Send className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                {uploading ? "Sending…" : editingCompleted ? "Save & resend corrected report" : selectedTest ? `Send ${selectedTest} result` : "Verify & publish results"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </HospitalPortalShell>
  );
}

function MetricCard({ title, value, icon, tone, hint, onClick }: { title: string; value: number; icon: ReactNode; tone: "amber" | "teal" | "blue"; hint: string; onClick: () => void }) {
  const color = { amber: "border-amber-200 bg-amber-50 text-amber-700", teal: "border-blue-100 bg-blue-50 text-[#0056D2]", blue: "border-blue-200 bg-blue-50 text-blue-700" }[tone];
  return (
    <Card onClick={onClick} className="rounded-2xl border-slate-200 bg-white shadow-sm cursor-pointer hover:shadow-md hover:border-blue-200 transition-shadow">
      <CardContent className="flex items-center justify-between p-5">
        <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</p><p className="mt-1 text-2xl font-black text-slate-900">{value}</p><p className="text- font-bold text-[#0056D2] mt-1">{hint}</p></div>
        <div className={`grid h-12 w-12 place-items-center rounded-2xl border ${color}`}>{icon}</div>
      </CardContent>
    </Card>
  );
}

function OrderList({ orders, pending = false, onOpen, loading }: { orders: LabOrder[]; pending?: boolean; onOpen: (order: LabOrder, editCompleted?: boolean, singleTest?: string) => void; loading: boolean }) {
  if (loading && !orders.length) return <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Loading laboratory orders…</CardContent></Card>;
  if (!orders.length) return <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">No {pending ? "pending" : "completed"} laboratory orders found.</CardContent></Card>;
  return <div className="space-y-4">{orders.map((order) => (
    <Card key={order.id} className="rounded-2xl border-slate-200 bg-white shadow-sm">
      <CardHeader className="pb-3"><div className="flex flex-wrap items-start justify-between gap-3"><div className="space-y-1"><CardTitle className="text-base">{order.patient?.full_name ?? "Unknown patient"}</CardTitle><p className="text-xs text-muted-foreground">MRN: {order.patient?.mrn ?? "—"} · Requested {new Date(order.created_at).toLocaleString()}</p>{String(order.nhis_vetting_status || "").toLowerCase() === "approved" ? <span className="inline-block bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold text-">✓ {String(order.payer_type || "").toLowerCase().includes("nhis") ? "NHIS" : "HMO"} Approved → Lab</span> : null}</div><Badge variant={pending ? "secondary" : "default"}>{pending ? order.status.replaceAll("_", " ") : "Completed"}</Badge></div></CardHeader>
      <CardContent className="space-y-3"><p className="text-sm font-semibold text-[#0056D2]">Tests: {order.tests.join(", ") || "No tests listed"}</p>
        {order.clinical_notes ? <p className="text-sm text-slate-600"><strong>Clinical notes:</strong> {order.clinical_notes}</p> : null}
        {!pending && order.results ? <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700">{order.results}</pre> : null}
        {order.result_image_url ? <a href={order.result_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0056D2] hover:underline"><ExternalLink className="h-4 w-4" />View attached report</a> : null}
        {pending ? <div className="space-y-2">{order.tests.map((testName) => { const sent = (order.results ?? "").includes(`=== TEST: ${testName} ===`); return (<div key={testName} className="flex items-center justify-between gap-2 rounded-xl border p-2"><span className="text-sm font-medium">{testName} {sent ? <Badge className="bg-blue-50 text-[#0056D2]">Sent ✓</Badge> : <Badge variant="secondary">Pending</Badge>}</span><Button type="button" disabled={sent} onClick={() => onOpen(order, false, testName)} className="gap-2 rounded-xl bg-[#0056D2] text-white hover:bg-[#0056D2] cursor-pointer disabled:opacity-50"><Send className="h-4 w-4" />{sent ? "Sent" : `Send ${testName}`}</Button></div>); })}<p className="text-xs text-slate-500">Send each test as soon as it is ready. Order completes when the last test is sent.</p></div> : <Button type="button" onClick={() => onOpen(order, true)} variant="outline" className="gap-2 rounded-xl border-blue-100 text-[#0056D2] hover:bg-blue-50 cursor-pointer"><Pencil className="h-4 w-4" />Edit & resend</Button>}
      </CardContent>
    </Card>
  ))}</div>;
}
