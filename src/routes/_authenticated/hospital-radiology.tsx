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
import StaffSessionBanner from "@/components/StaffSessionBanner";
import { 
  Building2, 
  RefreshCw, 
  Search, 
  FileCheck, 
  Upload, 
  Image as ImageIcon, 
  Stethoscope, 
  CheckCircle2, 
  Clock, 
  FileText,
  ExternalLink,
  ShieldCheck,
  Loader2
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-radiology")({
  head: () => ({
    meta: [
      { title: "Hospital Radiology & Imaging — D-Coramed" },
      { name: "description", content: "Complete hospital imaging queue, DICOM/image result uploads, radiology reporting, and doctor sign-offs." },
      { property: "og:title", content: "Hospital Radiology & Imaging — D-Coramed" },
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
  order_kind: string; // 'lab' or 'radiology' / 'imaging'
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

function HospitalRadiology() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";

  const [orders, setOrders] = useState<DiagnosticOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending");
  const [query, setQuery] = useState("");

  // Modal / Upload States for fulfilling an order
  const [selectedOrder, setSelectedOrder] = useState<DiagnosticOrder | null>(null);
  const [findings, setFindings] = useState("");
  const [impression, setImpression] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadRadiologyOrders = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    
    const { data, error } = await supabase
      .from("hospital_diagnostic_orders")
      .select(`id, hospital_id, encounter_id, order_kind, tests, status, clinical_notes, result_notes, result_path, created_at, encounter:hospital_encounters(hospital_patient_id, patient:hospital_patients(full_name, mrn, gender, date_of_birth, phone))`)
      .eq("hospital_id", hospitalId)
      .eq("order_kind", "radiology")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) {
      toast.error("Could not load radiology orders.");
      return;
    }
    setOrders(((data ?? []) as any[]).map((o) => ({ ...o, hospital_patient_id: o.encounter?.hospital_patient_id, patient: o.encounter?.patient, test_name: (o.tests ?? []).join(", "), results: o.result_notes, result_image_url: o.result_path })) as DiagnosticOrder[]);
  }, [hospitalId]);

  useEffect(() => {
    void loadRadiologyOrders();
  }, [loadRadiologyOrders]);

  async function handleUploadAndSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!selectedOrder || !hospitalId) return;

    if (!findings.trim() || !impression.trim()) {
      toast.error("Please provide both radiological findings and clinical impression.");
      return;
    }

    setUploading(true);
    let uploadedUrl = selectedOrder.result_image_url;

    try {
      // 1. Upload result image / DICOM scan if provided
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${hospitalId}/${selectedOrder.id}-${Date.now()}.${fileExt}`;
        const { error: uploadErr } = await supabase.storage
          .from("hospital-diagnostics")
          .upload(fileName, imageFile, { upsert: true });

        if (uploadErr) {
          // Fallback or alert if storage bucket isn't configured yet
          console.warn("Storage bucket note:", uploadErr.message);
        } else {
          const { data: publicUrlData } = supabase.storage
            .from("hospital-diagnostics")
            .getPublicUrl(fileName);
          uploadedUrl = publicUrlData.publicUrl;
        }
      }

      // 2. Format final report string
      const formattedReport = `FINDINGS:\n${findings.trim()}\n\nIMPRESSION:\n${impression.trim()}`;

      // 3. Update Diagnostic Order in Supabase
      const { error: updateErr } = await supabase
        .from("hospital_diagnostic_orders")
        .update({
          status: "completed",
          result_notes: formattedReport, result_uploaded_at: new Date().toISOString(),
          result_path: uploadedUrl,
          handled_by: user?.id ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedOrder.id)
        .eq("hospital_id", hospitalId);

      if (updateErr) {
        toast.error(updateErr.message);
        setUploading(false);
        return;
      }

      toast.success("Radiology report uploaded and submitted successfully!");
      setSelectedOrder(null);
      setFindings("");
      setImpression("");
      setImageFile(null);
      await loadRadiologyOrders();
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit report.");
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
      title="Radiology & Imaging Suite"
      referenceLayout="radiology"
      description="Manage imaging requests, upload scan results & DICOM files, and issue diagnostic reports."
      allowed={["radiologist", "radiology_technician", "hospital_admin", "hospital_it", "doctor"]}
    >
      <StaffSessionBanner />
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#3D1E6B] text-white rounded-3xl p-6 shadow-sm border border-purple-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-purple-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Radiology & Medical Imaging
            </div>
            <h1 className="text-2xl font-black tracking-tight">Radiology Workstation & Report Center</h1>
            <p className="text-purple-100 text-xs mt-1">
              Process imaging requests, upload scan plates, review clinical histories, and issue certified radiology reports.
            </p>
          </div>

          <Button onClick={loadRadiologyOrders} variant="outline" className="bg-purple-800 hover:bg-purple-800 text-white border-purple-600 text-xs font-bold gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Queue
          </Button>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Pending Requests</p>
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
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Completed Reports</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{completedOrders.length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-purple-100 border-purple-200 text-[#3D1E6B]">
                <FileCheck className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white sm:col-span-2 lg:col-span-1">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Imaging Queue</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{orders.length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-blue-50 border-blue-200 text-blue-700">
                <ImageIcon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs & Search */}
        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto">
              <TabsTrigger value="pending" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#3D1E6B] data-[state=active]:text-white">
                Pending Requests ({pendingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#3D1E6B] data-[state=active]:text-white">
                Completed Reports ({completedOrders.length})
              </TabsTrigger>
            </TabsList>

            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search patient name, MRN, or scan type..." 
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
                  <Clock className="h-4 w-4 text-amber-600" /> Pending Imaging Orders Awaiting Radiologist Report
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No pending radiology orders found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => (
                      <div key={ord.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/50 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-slate-900 text-sm">{ord.patient?.full_name ?? "Unknown Patient"}</p>
                            <Badge className="bg-purple-100 text-purple-800 border-purple-200 font-bold">{ord.patient?.mrn || "VS/000001"}</Badge>
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 font-bold">Pending Scan/Report</Badge>
                          </div>
                          <p className="font-bold text-purple-800 text-xs mt-0.5">Imaging Order: {ord.test_name}</p>
                          <p className="text-slate-500">
                            Ordered: <span className="font-mono text-slate-700">{new Date(ord.created_at).toLocaleString()}</span>
                            {ord.clinical_notes ? ` · Notes: ${ord.clinical_notes}` : ""}
                          </p>
                        </div>
                        <Button 
                          onClick={() => {
                            setSelectedOrder(ord);
                            setFindings("");
                            setImpression("");
                            setImageFile(null);
                          }}
                          className="bg-[#3D1E6B] hover:bg-purple-800 text-white font-bold rounded-xl gap-2 shrink-0"
                        >
                          <Upload className="w-4 h-4" /> Upload & Report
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
                  <CheckCircle2 className="h-4 w-4 text-purple-600" /> Completed Radiology & Imaging Reports
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No completed radiology reports found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => (
                      <div key={ord.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-white text-xs shadow-sm">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-slate-900 text-sm">{ord.patient?.full_name ?? "Unknown Patient"}</p>
                            <Badge className="bg-[#FF6B00]/15 text-[#FF6B00] border-purple-200 font-bold">{ord.patient?.mrn || "VS/000001"}</Badge>
                            <Badge className="bg-[#FF6B00]/15 text-[#FF6B00] border-purple-200 font-bold">Completed</Badge>
                          </div>
                          <p className="font-bold text-slate-900 text-xs">Imaging Study: {ord.test_name}</p>
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-[11px] whitespace-pre-wrap text-slate-700">
                            {ord.results || "No text report recorded."}
                          </div>
                          {ord.result_image_url ? (
                            <div className="pt-1 flex items-center gap-2">
                              <a 
                                href={ord.result_image_url} 
                                target="_blank" 
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-[#3D1E6B] font-bold hover:underline"
                              >
                                <ImageIcon className="w-3.5 h-3.5" /> View Scan / DICOM Image <ExternalLink className="w-3 h-3" />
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

        {/* Modal: Upload & Issue Radiology Report */}
        <Dialog open={Boolean(selectedOrder)} onOpenChange={(open) => !open && setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-base font-extrabold flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-[#3D1E6B]" /> Issue Radiology Report & Upload Scan
              </DialogTitle>
              <DialogDescription className="text-xs">
                Patient: <span className="font-bold text-slate-900">{selectedOrder?.patient?.full_name}</span> ({selectedOrder?.patient?.mrn || "VS/000001"}) · Study: <span className="font-bold text-slate-900">{selectedOrder?.test_name}</span>
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleUploadAndSubmit} className="space-y-4 text-xs pt-2">
              {selectedOrder?.clinical_notes ? (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-900">
                  <span className="font-bold">Doctor's Clinical Notes:</span> {selectedOrder.clinical_notes}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label className="font-bold">Upload Scan Image / DICOM / Plate (Optional)</Label>
                <Input 
                  type="file" 
                  accept="image/*,application/pdf"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className="bg-slate-50 cursor-pointer text-xs" 
                />
                <p className="text-[11px] text-slate-500">Attach X-Ray image, Ultrasound snapshot, MRI/CT scan file, or PDF report.</p>
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Radiological Findings *</Label>
                <Textarea 
                  required 
                  rows={4} 
                  placeholder="Detail anatomical observations, radiopacity, dimensions, masses, bone integrity..." 
                  value={findings} 
                  onChange={(e) => setFindings(e.target.value)} 
                  className="bg-slate-50" 
                />
              </div>

              <div className="space-y-1.5">
                <Label className="font-bold">Clinical Impression / Conclusion *</Label>
                <Textarea 
                  required 
                  rows={3} 
                  placeholder="Provide final diagnosis, BIRADS score, or pathological impression..." 
                  value={impression} 
                  onChange={(e) => setImpression(e.target.value)} 
                  className="bg-slate-50" 
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="rounded-xl font-bold" onClick={() => setSelectedOrder(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading} className="bg-[#FF6B00] hover:bg-[#E85D00] text-white font-bold rounded-xl gap-2">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Sign & Submit Report
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </HospitalPortalShell>
  );
}
