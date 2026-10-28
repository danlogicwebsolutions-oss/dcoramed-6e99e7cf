// @ts-nocheck -- schema drift from externally added code; see roadmap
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
import { 
  Building2, 
  RefreshCw, 
  Search, 
  FileCheck, 
  Upload, 
  FlaskConical, 
  CheckCircle2, 
  Clock, 
  ExternalLink,
  Loader2,
  TestTube2
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-lab")({
  head: () => ({
    meta: [
      { title: "Hospital Laboratory & Pathology — D-Coramed" },
      { name: "description", content: "Complete hospital diagnostic lab queue, parameter value inputs, specimen tracking, and physician result sync." },
      { property: "og:title", content: "Hospital Laboratory & Pathology — D-Coramed" },
      { property: "og:type", content: "website" },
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
  test_name: string;
  status: string; // 'pending', 'completed', 'cancelled'
  clinical_notes: string | null;
  results: string | null;
  result_image_url: string | null;
  created_at: string;
  patient?: {
    full_name: string;
    mrn: string;
    gender: string | null;
    date_of_birth: string | null;
    phone: string | null;
  };
};

function HospitalLab() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";

  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending");
  const [query, setQuery] = useState("");

  // Modal / Result States for fulfilling a lab order
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);
  const [labValues, setLabValues] = useState("");
  const [pathologistRemarks, setPathologistRemarks] = useState("");
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadLabOrders = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    
    const { data, error } = await supabase
      .from("hospital_diagnostic_orders")
      .select(`
        id,
        hospital_id,
        hospital_patient_id,
        encounter_id,
        order_kind,
        test_name,
        status,
        clinical_notes,
        results,
        result_image_url,
        created_at,
        patient:hospital_patients(full_name, mrn, gender, date_of_birth, phone)
      `)
      .eq("hospital_id", hospitalId)
      .or("order_kind.eq.lab,order_kind.eq.laboratory,test_name.ilike.%blood%,test_name.ilike.%panel%,test_name.ilike.%culture%,test_name.ilike.%test%,test_name.ilike.%urinalysis%,test_name.ilike.%malaria%,test_name.ilike.%widal%")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) {
      toast.error("Could not load laboratory orders.");
      return;
    }
    setOrders((data ?? []) as LabOrder[]);
  }, [hospitalId]);

  useEffect(() => {
    void loadLabOrders();
  }, [loadLabOrders]);

  async function handleUploadAndSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedOrder || !hospitalId) return;

    if (!labValues.trim() || !pathologistRemarks.trim()) {
      toast.error("Please enter the test parameter values and pathologist remarks.");
      return;
    }

    setUploading(true);
    let uploadedUrl = selectedOrder.result_image_url;

    try {
      // 1. Upload result attachment if provided
      if (reportFile) {
        const fileExt = reportFile.name.split('.').pop();
        const fileName = `lab-${hospitalId}/${selectedOrder.id}-${Date.now()}.${fileExt}`;
        const { error: uploadErr } = await supabase.storage
          .from("hospital-diagnostics")
          .upload(fileName, reportFile, { upsert: true });

        if (uploadErr) {
          console.warn("Storage warning:", uploadErr.message);
        } else {
          const { data: publicUrlData } = supabase.storage
            .from("hospital-diagnostics")
            .getPublicUrl(fileName);
          uploadedUrl = publicUrlData.publicUrl;
        }
      }

      // 2. Format final lab report string
      const formattedReport = `PARAMETER VALUES:\n${labValues.trim()}\n\nPATHOLOGIST REMARKS / INTERPRETATION:\n${pathologistRemarks.trim()}`;

      // 3. Update Diagnostic Order in Supabase
      const { error: updateErr } = await supabase
        .from("hospital_diagnostic_orders")
        .update({
          status: "completed",
          results: formattedReport,
          result_image_url: uploadedUrl,
          completed_by: user?.id ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedOrder.id)
        .eq("hospital_id", hospitalId);

      if (updateErr) {
        toast.error(updateErr.message);
        setUploading(false);
        return;
      }

      toast.success("Laboratory results successfully recorded and published!");
      setSelectedOrder(null);
      setLabValues("");
      setPathologistRemarks("");
      setReportFile(null);
      await loadLabOrders();
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit lab report.");
    } finally {
      setUploading(false);
    }
  }

  const pendingOrders = orders.filter((o) => o.status !== "completed");
  const completedOrders = orders.filter((o) => o.status === "completed");

  const filteredOrders = (tab === "pending" ? pendingOrders : completedOrders).filter((o) => {
    const q = query.toLowerCase();
    const patName = o.patient?.full_name?.toLowerCase() ?? "";
    const mrn = o.patient?.mrn?.toLowerCase() ?? "";
    const test = o.test_name.toLowerCase();
    return patName.includes(q) || mrn.includes(q) || test.includes(q);
  });

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Laboratory & Pathology Suite"
      referenceLayout="laboratory"
      description="Manage lab test requisitions, input parameter results, attach lab reports, and dispatch findings to doctors."
      allowed={["lab_scientist", "pathologist", "hospital_admin", "hospital_it", "doctor", "nurse"]}
    >
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#0f766e] text-white rounded-3xl p-6 shadow-sm border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Medical Laboratory & Pathology
            </div>
            <h1 className="text-2xl font-black tracking-tight">Laboratory Workstation & Analysis Center</h1>
            <p className="text-teal-100 text-xs mt-1">
              Process blood panels, urinalysis, cultures, and biopsies. Enter clinical values and sign off lab reports.
            </p>
          </div>

          <Button onClick={loadLabOrders} variant="outline" className="bg-teal-800 hover:bg-teal-900 text-white border-teal-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Queue
          </Button>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Pending Lab Tests</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{pendingOrders.length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-amber-50 border-amber-200 text-amber-700">
                <Clock className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Completed Results</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{completedOrders.length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-teal-50 border-teal-200 text-[#0f766e]">
                <FileCheck className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white sm:col-span-2 lg:col-span-1">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Requisitions</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{orders.length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-blue-50 border-blue-200 text-blue-700">
                <FlaskConical className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs & Search */}
        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto">
              <TabsTrigger value="pending" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">
                Pending Tests ({pendingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">
                Completed Results ({completedOrders.length})
              </TabsTrigger>
            </TabsList>

            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search patient name, MRN, or test name..." 
                value={query} 
                onChange={(e) => setQuery(e.target.value)} 
                className="pl-9 text-xs bg-white rounded-xl border-slate-200" 
              />
            </div>
          </div>

          <TabsContent value="pending" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600" /> Pending Lab Requisitions Awaiting Analysis & Entry
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No pending laboratory orders found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => (
                      <div key={ord.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-slate-900 text-sm">{ord.patient?.full_name ?? "Unknown Patient"}</p>
                            <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{ord.patient?.mrn || "VS/000001"}</Badge>
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 font-bold">Awaiting Sample / Values</Badge>
                          </div>
                          <p className="font-bold text-teal-900 text-xs mt-0.5">Test Ordered: {ord.test_name}</p>
                          <p className="text-slate-500">
                            Requested: <span className="font-mono text-slate-700">{new Date(ord.created_at).toLocaleString()}</span>
                            {ord.clinical_notes ? ` · Notes: ${ord.clinical_notes}` : ""}
                          </p>
                        </div>
                        <Button 
                          onClick={() => {
                            setSelectedOrder(ord);
                            setLabValues("");
                            setPathologistRemarks("");
                            setReportFile(null);
                          }}
                          className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2 shrink-0"
                        >
                          <TestTube2 className="w-4 h-4" /> Enter Values & Report
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Completed Laboratory Test Results
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No completed laboratory reports found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => (
                      <div key={ord.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-white text-xs shadow-sm">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-slate-900 text-sm">{ord.patient?.full_name ?? "Unknown Patient"}</p>
                            <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">{ord.patient?.mrn || "VS/000001"}</Badge>
                            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 font-bold">Completed</Badge>
                          </div>
                          <p className="font-bold text-slate-900 text-xs">Test: {ord.test_name}</p>
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-[11px] whitespace-pre-wrap text-slate-700">
                            {ord.results || "No parameter values recorded."}
                          </div>
                          {ord.result_image_url ? (
                            <div className="pt-1 flex items-center gap-2">
                              <a 
                                href={ord.result_image_url} 
                                target="_blank" 
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-[#0f766e] font-bold hover:underline"
                              >
                                <FlaskConical className="w-3.5 h-3.5" /> View Attached Lab Report Document <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modal: Input Lab Values & Issue Report */}
        <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => !open && setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-extrabold flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-[#0f766e]" /> Enter Lab Values & Sign Report
              </DialogTitle>
              <DialogDescription className="text-xs">
                Patient: <span className="font-bold text-slate-900">{selectedOrder?.patient?.full_name}</span> ({selectedOrder?.patient?.mrn || "VS/000001"}) · Test: <span className="font-bold text-slate-900">{selectedOrder?.test_name}</span>
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleUploadAndSubmit} className="space-y-4 text-xs pt-2">
              {selectedOrder?.clinical_notes ? (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900">
                  <span className="font-bold">Doctor's Instructions / Notes:</span> {selectedOrder.clinical_notes}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label className="font-bold">Test Parameter Values & Metrics *</Label>
                <Textarea 
                  required 
                  rows={4} 
                  placeholder="e.g., Hemoglobin: 13.5 g/dL (Normal), WBC: 11.2 x10^3/uL (Elevated), Platelets: 250 x10^3/uL..." 
                  value={labValues} 
                  onChange={(e) => setLabValues(e.target.value)} 
                  className="bg-slate-50 font-mono" 
                />
                <p className="text-[11px] text-slate-500">List individual parameters, measured quantities, units, and ranges.</p>
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Pathologist Remarks & Clinical Interpretation *</Label>
                <Textarea 
                  required 
                  rows={3} 
                  placeholder="Summarize clinical significance, pathology impressions, or recommendations..." 
                  value={pathologistRemarks} 
                  onChange={(e) => setPathologistRemarks(e.target.value)} 
                  className="bg-slate-50" 
                />
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Attach Lab Document / PDF Scan (Optional)</Label>
                <Input 
                  type="file" 
                  accept="image/*,application/pdf"
                  onChange={(e) => setReportFile(e.target.files?.[0] ?? null)}
                  className="bg-slate-50 cursor-pointer text-xs" 
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="rounded-xl font-bold" onClick={() => setSelectedOrder(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Verify & Publish Results
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}
