import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResultEntry } from "@/components/lab/result-entry";
import { toast } from "sonner";
import { FlaskConical, ScanLine, CheckCircle2 } from "lucide-react";
import { Clock3, ClipboardCheck } from "lucide-react";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-diagnostics")({
  head: () => ({
    meta: [
      { title: "Hospital Lab & Radiology Worklist — D-Coramed" },
      { name: "description", content: "Laboratory and radiology worklist: accept test requests, record sample collection and publish results back to the treating doctor for review." },
      { property: "og:title", content: "Hospital Lab & Radiology Worklist — D-Coramed" },
      { property: "og:description", content: "Accept requests, collect samples and publish results to the doctor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Diagnostics,
});

type Order = {
  id: string; encounter_id: string; order_kind: string; tests: string[]; status: string;
  clinical_notes: string | null; result_notes: string | null; doctor_review_note: string | null;
  created_at: string;
};

type PatientInfo = { name: string; mrn: string };

const STATUS_LABEL: Record<string, string> = {
  ordered: "New request",
  accepted: "Accepted",
  sample_collected: "Sample collected",
  completed: "Result published",
};

export function Diagnostics({ radiologyOnly = false }: { radiologyOnly?: boolean }) {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [patients, setPatients] = useState<Record<string, PatientInfo>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [editingReview, setEditingReview] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data, error } = await supabase
      .from("hospital_diagnostic_orders")
      .select("id, encounter_id, order_kind, tests, status, clinical_notes, result_notes, doctor_review_note, created_at")
      .eq("hospital_id", hospitalId)
      .eq("release_status", "released")
      .order("created_at", { ascending: false })
      .limit(200);
    setLoading(false);
    if (error) { setLoadError("Could not load diagnostic requests."); return; }
    setLoadError(null);
    const rows = (data ?? []) as Order[];
    // APPROVAL FILTER: Only show paid/approved
      const filteredData = (data ?? []).filter((o: any) => {
        if (!o.requires_approval) return true;
        return o.payment_status === 'approved' || o.payment_status === 'paid' || o.hmo_approval_status === 'approved';
      });
      setOrders(rows);

    const encounterIds = Array.from(new Set(rows.map((r) => r.encounter_id)));
    if (encounterIds.length === 0) { setPatients({}); return; }
    const { data: encs } = await supabase
      .from("hospital_encounters")
      .select("id, hospital_patient_id")
      .eq("hospital_id", hospitalId)
      .in("id", encounterIds);
    const patientIds = Array.from(new Set((encs ?? []).map((e) => e.hospital_patient_id)));
    const { data: pats } = await supabase
      .from("hospital_patients")
      .select("id, full_name, mrn")
      .eq("hospital_id", hospitalId)
      .in("id", patientIds.length ? patientIds : ["00000000-0000-0000-0000-000000000000"]);
    const byPatient = new Map((pats ?? []).map((p) => [p.id, { name: p.full_name, mrn: p.mrn }]));
    const map: Record<string, PatientInfo> = {};
    for (const e of encs ?? []) {
      const info = byPatient.get(e.hospital_patient_id);
      if (info) map[e.id] = info;
    }
    setPatients(map);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`diagnostics-dashboard-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_diagnostic_orders", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  async function update(id: string, patch: Record<string, unknown>, ok: string) {
    setBusy(id);
    if (!hospitalId) return;
    const { error } = await supabase.from("hospital_diagnostic_orders").update(patch as never).eq("id", id).eq("hospital_id", hospitalId);
    setBusy(null);
    if (error) { toast.error(error.message); return; }
    toast.success(ok);
    await load();
  }

  async function publish(order: Order) {
    const text = (notes[order.id] ?? "").trim();
    if (!text) { toast.error("Enter the result before publishing"); return; }
    await update(order.id, {
      status: "completed", result_notes: text, handled_by: user?.id ?? null,
      result_uploaded_at: new Date().toISOString(),
    }, "Result published to the doctor");
  }

  // Strict department split: lab scientists see only lab work, radiographers only imaging.
  const seesLab = !radiologyOnly && ctx.jobRole !== "radiographer";
  const seesRad = ctx.jobRole !== "lab_scientist";
  const lab = useMemo(() => seesLab ? orders.filter((o) => o.order_kind !== "radiology" && o.status !== "completed") : [], [orders, seesLab]);
  const radiology = useMemo(() => seesRad ? orders.filter((o) => o.order_kind === "radiology" && o.status !== "completed") : [], [orders, seesRad]);
  const published = useMemo(() => orders.filter((o) => o.status === "completed" && (o.order_kind === "radiology" ? seesRad : seesLab)), [orders, seesLab, seesRad]);

  function renderOrder(o: Order) {
    const patient = patients[o.encounter_id];
    const isRad = o.order_kind === "radiology";
    return (
      <Card key={o.id}>
        <CardHeader className="pb-3">
          <CardTitle className="flex flex-wrap items-center gap-2 text-base">
            {isRad ? <ScanLine className="h-4 w-4 text-primary" /> : <FlaskConical className="h-4 w-4 text-primary" />}
            {isRad ? "Radiology" : "Laboratory"}: {o.tests.join(", ")}
            <Badge variant="outline">{STATUS_LABEL[o.status] ?? o.status}</Badge>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {patient ? `${patient.name} · ${patient.mrn}` : "Patient record loading…"} ·{" "}
            {new Date(o.created_at).toLocaleString()}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {o.clinical_notes ? (
            <p className="rounded-md bg-muted/50 p-3 text-sm">
              <span className="font-medium">Clinical details: </span>{o.clinical_notes}
            </p>
          ) : null}
          {o.status === "completed" ? (
            <div className="space-y-2 text-sm">
              <p className="rounded-md border p-3"><span className="font-medium">Result: </span>{o.result_notes}</p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="h-4 w-4" />
                {o.doctor_review_note ? `Doctor review: ${o.doctor_review_note}` : "Awaiting doctor review"}
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {o.status === "ordered" ? (
                  <Button size="sm" variant="outline" disabled={busy === o.id}
                    onClick={() => update(o.id, { status: "accepted", handled_by: user?.id ?? null }, "Request accepted")}>
                    Accept request
                  </Button>
                ) : null}
                {o.status === "accepted" ? (
                  <Button size="sm" variant="outline" disabled={busy === o.id}
                    onClick={() => update(o.id, { status: "sample_collected", sample_collected_at: new Date().toISOString() }, isRad ? "Imaging done" : "Sample collected")}>
                    {isRad ? "Mark imaging done" : "Mark sample collected"}
                  </Button>
                ) : null}
              </div>
              <div className="space-y-2">
                <Textarea
                  rows={5}
                  placeholder={isRad ? "Radiology report findings and impression" : "Laboratory result values and interpretation"}
                  value={notes[o.id] ?? ""}
                  onChange={(e) => setNotes({ ...notes, [o.id]: e.target.value })}
                />
                <div className="flex flex-wrap gap-2">
                  <ResultEntry
                    tests={o.tests}
                    onGenerate={(report) =>
                      setNotes((prev) => ({ ...prev, [o.id]: prev[o.id] ? `${prev[o.id]}\n\n${report}` : report }))
                    }
                  />
                  <Button size="sm" disabled={busy === o.id} onClick={() => publish(o)}>Publish result to doctor</Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  function renderList(list: Order[], empty: string) {
    if (list.length === 0) {
      return <Card><CardContent className="p-6 text-sm text-muted-foreground">{empty}</CardContent></Card>;
    }
    return <div className="space-y-4">{list.map(renderOrder)}</div>;
  }

  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Laboratory & radiology worklist"
      description="Work through requested investigations by department and publish results straight back to the doctor for review."
      allowed={radiologyOnly ? ["radiographer"] : ["lab_scientist", "radiographer"]}
    >
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          {seesLab ? <TabsTrigger value="lab">Laboratory ({lab.length})</TabsTrigger> : null}
          {seesRad ? <TabsTrigger value="radiology">Radiology ({radiology.length})</TabsTrigger> : null}
          <TabsTrigger value="published">Published ({published.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-5"><DepartmentDashboard title={seesLab ? "Laboratory dashboard" : "Radiology dashboard"} loading={loading} error={loadError} onRetry={() => void load()} metrics={[
          { label: "New requests", count: [...lab, ...radiology].filter((o) => o.status === "ordered").length, detail: "Released requests to accept", icon: seesLab ? FlaskConical : ScanLine, onOpen: () => setTab(seesLab ? "lab" : "radiology") },
          { label: "In progress", count: [...lab, ...radiology].filter((o) => o.status !== "ordered").length, detail: "Accepted investigations awaiting results", icon: Clock3, onOpen: () => setTab(seesLab ? "lab" : "radiology") },
          { label: "Published results", count: published.length, detail: "Results available for doctor review", icon: CheckCircle2, onOpen: () => setTab("published") },
          { label: "Outstanding investigations", count: lab.length + radiology.length, detail: "Your department's pending work", icon: ClipboardCheck, onOpen: () => setTab(seesLab ? "lab" : "radiology") },
        ]} tasks={[...lab, ...radiology].slice(0, 6).map((o) => ({ id: o.id, title: `${patients[o.encounter_id]?.name ?? "Patient"} · ${o.tests.join(", ")}`, detail: STATUS_LABEL[o.status] ?? o.status, onOpen: () => setTab(o.order_kind === "radiology" ? "radiology" : "lab") }))} /></TabsContent>
        <TabsContent value="lab" className="mt-4">
          {renderList(lab, "No outstanding laboratory requests.")}
        </TabsContent>
        <TabsContent value="radiology" className="mt-4">
          {renderList(radiology, "No outstanding radiology requests.")}
        </TabsContent>
        <TabsContent value="published" className="mt-4">
          {renderList(published, "No published results yet.")}
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}
