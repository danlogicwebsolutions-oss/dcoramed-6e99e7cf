import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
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
import { Building2, CheckCircle2, Clock, ExternalLink, FileCheck, FlaskConical, Loader2, Pencil, RefreshCw, Search, Send, TestTube2 } from "lucide-react";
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
  status: string;
  clinical_notes: string | null;
  results: string | null;
  result_image_url: string | null;
  created_at: string;
  patient?: { full_name: string; mrn: string; gender: string | null; date_of_birth: string | null; phone: string | null };
};

const PARAMETER_SECTION = "TEST PARAMETER VALUES & METRICS";
const REMARKS_SECTION = "PATHOLOGIST REMARKS & CLINICAL INTERPRETATION";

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
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-Coramed Hospital";
  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending");
  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [editingCompleted, setEditingCompleted] = useState(false);
  const [editInstance, setEditInstance] = useState(0);
  const [labValues, setLabValues] = useState("");
  const [parametersComplete, setParametersComplete] = useState(false);
  const [pathologistRemarks, setPathologistRemarks] = useState("");
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [selectedTest, setSelectedTest] = useState<string | null>(null);
  // Tests already sent are encoded in result_notes as "=== TEST: <name> ===" headers
  const sentTestsOf = (order: LabOrder | null): string[] => {
    if (!order?.results) return [];
    return Array.from(order.results.matchAll(/=== TEST: (.+?) ===/g)).map((m) => m[1].trim());
  };
  const [uploading, setUploading] = useState(false);

  const loadLabOrders = useCallback(async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from("hospital_diagnostic_orders")
      .select("id, hospital_id, encounter_id, order_kind, tests, status, clinical_notes, result_notes, result_path, created_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, gender, date_of_birth, phone))")
      .eq("hospital_id", hospitalId)
      .eq("order_kind", "lab")
      .eq("release_status", "released")
      .order("created_at", { ascending: false });
    setLoading(false);
    if (error) { toast.error("Could not load laboratory orders."); return; }
      const filteredData = (data ?? []).filter((o: any) => {
        if (o.requires_approval === true) {
          return o.payment_status === 'approved' || o.payment_status === 'paid' || o.hmo_approval_status === 'approved';
        }
        return true;
      });
      setOrders((filteredData as any[]).map((order) => ({
      ...order,
      hospital_patient_id: order.encounter?.hospital_patient_id,
      patient: order.encounter?.patient,
      tests: order.tests ?? [],
      test_name: (order.tests ?? []).join(", "),
      results: order.result_notes,
      result_image_url: order.result_path,
    })) as LabOrder[]);
  }, [hospitalId]);

  useEffect(() => { void loadLabOrders(); }, [loadLabOrders]);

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
    if (!pathologistRemarks.trim()) {
      toast.error("Enter the pathologist remarks and clinical interpretation.");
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
      // Replace this test's old section on re-send, else append
      const report = editingCompleted ? thisSection : (existing ? `${existing}\n\n${thisSection}` : thisSection);
      const sentAfter = Array.from(new Set([...alreadySent, thisTest]));
      const allSent = editingCompleted || selectedOrder.tests.every((tt) => sentAfter.includes(tt));
      const { error: updateError } = await supabase.from("hospital_diagnostic_orders").update({
          status: allSent ? 'completed' : 'in_progress',
          result_notes: report,
          result_path: uploadedUrl,
          result_uploaded_at: new Date().toISOString(),
          handled_by: user?.id ?? null,
          updated_at: new Date().toISOString(),
        }).eq("id", selectedOrder.id).eq("hospital_id", hospitalId)
          .eq("order_kind", "lab").eq("release_status", "released")
          .select("id").single();
      if (updateError) throw updateError;
      // Only move encounter to doctor review when LAST test is sent (valid enum: "review", NOT "doctor_review")
      if (allSent && selectedOrder.encounter_id) {
        const { error: encError } = await supabase.from("hospital_encounters").update({ stage: "review", status: "open" } as never).eq("id", selectedOrder.encounter_id).eq("hospital_id", hospitalId);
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

  const pendingOrders = orders.filter((order) => order.status !== "completed"); // includes in_progress = some tests sent, some pending
  const completedOrders = orders.filter((order) => order.status === "completed");
  const visibleOrders = (tab === "pending" ? pendingOrders : completedOrders).filter((order) => {
    const term = query.trim().toLowerCase();
    return !term || order.patient?.full_name?.toLowerCase().includes(term) || order.patient?.mrn?.toLowerCase().includes(term) || order.tests.join(" ").toLowerCase().includes(term);
  });

  return (
    <HospitalPortalShell module="private_emr" ctx={ctx} title="Laboratory & Pathology Suite" description="Manage laboratory requisitions, capture structured parameter results, attach reports, and publish findings." allowed={["lab_scientist", "hospital_admin", "doctor", "nurse"]}>
      <StaffSessionBanner />
      <div className="space-y-6">
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-teal-800 bg-[#0f766e] p-6 text-white md:flex-row md:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-200"><Building2 className="h-4 w-4" />{hospitalName} · Medical Laboratory & Pathology</div>
            <h1 className="text-2xl font-black tracking-tight">Laboratory Workstation & Analysis Center</h1>
            <p className="mt-1 text-xs text-teal-100">Record measured results, verify applicable reference intervals, and sign off reports.</p>
          </div>
          <Button onClick={() => void loadLabOrders()} variant="outline" className="gap-2 border-teal-600 bg-teal-800 text-xs font-bold text-white hover:bg-teal-900"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />Refresh queue</Button>
        </section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard title="Pending lab tests" value={pendingOrders.length} icon={<Clock className="h-6 w-6" />} tone="amber" />
          <MetricCard title="Completed results" value={completedOrders.length} icon={<FileCheck className="h-6 w-6" />} tone="teal" />
          <MetricCard title="Total requisitions" value={orders.length} icon={<FlaskConical className="h-6 w-6" />} tone="blue" />
        </div>
        <Tabs value={tab} onValueChange={setTab} className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <TabsList className="h-auto rounded-2xl border bg-white p-1.5">
              <TabsTrigger value="pending" className="rounded-xl">Pending ({pendingOrders.length})</TabsTrigger>
              <TabsTrigger value="completed" className="rounded-xl">Completed ({completedOrders.length})</TabsTrigger>
            </TabsList>
            <div className="relative w-full sm:max-w-sm"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patient, MRN, or test" className="rounded-xl bg-white pl-9" /></div>
          </div>
          <TabsContent value="pending" className="mt-0"><OrderList orders={visibleOrders} pending onOpen={openOrder} loading={loading} /></TabsContent>
          <TabsContent value="completed" className="mt-0"><OrderList orders={visibleOrders} onOpen={openOrder} loading={loading} /></TabsContent>
        </Tabs>
      </div>
      <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => { if (!open) closeEditor(); }}>
        <DialogContent className="max-h-[92vh] max-w-6xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-extrabold"><FlaskConical className="h-5 w-5 text-teal-700" />{editingCompleted ? "Edit & Resend Completed Report" : selectedTest ? `Enter Values & Send — ${selectedTest}` : "Enter Lab Values & Sign Report"}</DialogTitle>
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
              <Label htmlFor="pathologist-remarks" className="font-bold">Pathologist Remarks & Clinical Interpretation <span className="text-destructive">*</span></Label>
              <Textarea id="pathologist-remarks" required rows={4} value={pathologistRemarks} onChange={(event) => setPathologistRemarks(event.target.value)} placeholder="Document the professional interpretation, limitations, and recommendations relevant to the findings." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lab-report-file" className="font-bold">Attach laboratory document / PDF scan (optional)</Label>
              <Input id="lab-report-file" type="file" accept="image/*,application/pdf" onChange={(event) => setReportFile(event.target.files?.[0] ?? null)} />
              {reportFile ? <p className="text-xs text-slate-500">Selected: {reportFile.name}</p> : selectedOrder?.result_image_url ? <p className="text-xs text-slate-500">Current attachment will remain unless you upload a replacement.</p> : null}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={uploading} onClick={closeEditor}>Cancel</Button>
              <Button type="submit" disabled={uploading || !parametersComplete || !pathologistRemarks.trim()} className="gap-2 bg-teal-700 text-white hover:bg-teal-800">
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

function MetricCard({ title, value, icon, tone }: { title: string; value: number; icon: ReactNode; tone: "amber" | "teal" | "blue" }) {
  const color = { amber: "border-amber-200 bg-amber-50 text-amber-700", teal: "border-teal-200 bg-teal-50 text-teal-700", blue: "border-blue-200 bg-blue-50 text-blue-700" }[tone];
  return <Card className="rounded-2xl border-slate-200 bg-white shadow-sm"><CardContent className="flex items-center justify-between p-5"><div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</p><p className="mt-1 text-2xl font-black text-slate-900">{value}</p></div><div className={`grid h-12 w-12 place-items-center rounded-2xl border ${color}`}>{icon}</div></CardContent></Card>;
}

function OrderList({ orders, pending = false, onOpen, loading }: { orders: LabOrder[]; pending?: boolean; onOpen: (order: LabOrder, editCompleted?: boolean, singleTest?: string) => void; loading: boolean }) {
  if (loading && !orders.length) return <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Loading laboratory orders…</CardContent></Card>;
  if (!orders.length) return <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">No {pending ? "pending" : "completed"} laboratory orders found.</CardContent></Card>;
  return <div className="space-y-4">{orders.map((order) => (
    <Card key={order.id} className="rounded-2xl border-slate-200 bg-white shadow-sm">
      <CardHeader className="pb-3"><div className="flex flex-wrap items-start justify-between gap-3"><div className="space-y-1"><CardTitle className="text-base">{order.patient?.full_name ?? "Unknown patient"}</CardTitle><p className="text-xs text-muted-foreground">MRN: {order.patient?.mrn ?? "—"} · Requested {new Date(order.created_at).toLocaleString()}</p></div><Badge variant={pending ? "secondary" : "default"}>{pending ? order.status.replaceAll("_", " ") : "Completed"}</Badge></div></CardHeader>
      <CardContent className="space-y-3"><p className="text-sm font-semibold text-teal-900">Tests: {order.tests.join(", ") || "No tests listed"}</p>
        {order.clinical_notes ? <p className="text-sm text-slate-600"><strong>Clinical notes:</strong> {order.clinical_notes}</p> : null}
        {!pending && order.results ? <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-700">{order.results}</pre> : null}
        {order.result_image_url ? <a href={order.result_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"><ExternalLink className="h-4 w-4" />View attached report</a> : null}
        {pending ? <div className="space-y-2">{order.tests.map((testName) => { const sent = (order.results ?? "").includes(`=== TEST: ${testName} ===`); return (<div key={testName} className="flex items-center justify-between gap-2 rounded-xl border p-2"><span className="text-sm font-medium">{testName} {sent ? <Badge className="bg-emerald-100 text-emerald-800">Sent ✓</Badge> : <Badge variant="secondary">Pending</Badge>}</span><Button disabled={sent} onClick={() => onOpen(order, false, testName)} className="gap-2 rounded-xl bg-teal-700 text-white hover:bg-teal-800"><Send className="h-4 w-4" />{sent ? "Sent" : `Send ${testName}`}</Button></div>); })}<p className="text-xs text-slate-500">Send each test as soon as it is ready. Order completes when the last test is sent.</p></div> : <Button onClick={() => onOpen(order, true)} variant="outline" className="gap-2 rounded-xl border-teal-200 text-teal-800 hover:bg-teal-50"><Pencil className="h-4 w-4" />Edit & resend</Button>}
      </CardContent>
    </Card>
  ))}</div>;
}
