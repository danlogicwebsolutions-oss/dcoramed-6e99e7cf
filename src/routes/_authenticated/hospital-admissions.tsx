import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { PatientChartLookup } from "@/components/hospital/patient-chart";
import { AdmissionStatusBadge, type AdmissionStatus } from "@/components/hospital/admission-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BedDouble, Eye, LogOut, Activity, Users, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-admissions")({
  head: () => ({
    meta: [
      { title: "Admissions & Wards — D-Coramed" },
      { name: "description", content: "Inpatient dashboard: admitted and observation patients, ward occupancy, discharges and workflow statistics." },
      { property: "og:title", content: "Admissions & Wards — D-Coramed" },
      { property: "og:description", content: "Attend to admitted patients and track ward statistics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdmissionsPage,
});

type Row = {
  encounter_id?: string | null;
  id: string;
  ward_name: string;
  bed_number: string;
  admission_reason: string;
  attending_doctor: string;
  status: AdmissionStatus;
  admitted_at: string;
  discharged_at: string | null;
  patient: { mrn: string; full_name: string } | null;
};

function days(from: string, to?: string | null) {
  return Math.max(0, Math.round(((to ? new Date(to) : new Date()).getTime() - new Date(from).getTime()) / 86400000));
}

function AdmissionsPage() {
  const ctx = useHospital();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id ?? null;
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [counts, setCounts] = useState({ triage: 0, doctor: 0, diagnostics: 0, pharmacy: 0, billing: 0, completedToday: 0, injections: 0, oxygen: 0 });

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data } = await supabase
      .from("hospital_admissions")
      .select("id, encounter_id, ward_name, bed_number, admission_reason, attending_doctor, status, admitted_at, discharged_at, patient:hospital_patients(mrn, full_name)")
      .eq("hospital_id", hospitalId)
      .order("admitted_at", { ascending: false })
      .limit(500);
    setRows((data ?? []) as unknown as Row[]);

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const enc = (stage: string) =>
      supabase.from("hospital_encounters").select("id", { head: true, count: "exact" })
        .eq("hospital_id", hospitalId).eq("status", "open").eq("stage", stage as never);
    const [t, d, dx, ph, b, done, inj, oxy] = await Promise.all([
      enc("triage"), enc("doctor"), enc("diagnostics"), enc("pharmacy"), enc("billing"),
      supabase.from("hospital_encounters").select("id", { head: true, count: "exact" }).eq("hospital_id", hospitalId).eq("stage", "completed").gte("updated_at", today.toISOString()),
      supabase.from("hospital_prescriptions").select("id", { head: true, count: "exact" }).eq("hospital_id", hospitalId).eq("injection_status", "pending"),
      supabase.from("hospital_oxygen_orders").select("id", { head: true, count: "exact" }).eq("hospital_id", hospitalId).in("status", ["ordered", "running"]),
    ]);
    setCounts({
      triage: t.count ?? 0, doctor: d.count ?? 0, diagnostics: dx.count ?? 0, pharmacy: ph.count ?? 0,
      billing: b.count ?? 0, completedToday: done.count ?? 0, injections: inj.count ?? 0, oxygen: oxy.count ?? 0,
    });
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  const active = rows.filter((r) => r.status === "admitted" || r.status === "observation");
  const discharged = rows.filter((r) => r.status === "discharged");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const admittedToday = rows.filter((r) => new Date(r.admitted_at) >= today).length;
  const dischargedToday = discharged.filter((r) => r.discharged_at && new Date(r.discharged_at) >= today).length;
  const avgStay = discharged.length
    ? (discharged.reduce((s, r) => s + days(r.admitted_at, r.discharged_at), 0) / discharged.length).toFixed(1)
    : "0";

  const wards = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of active) m.set(r.ward_name, (m.get(r.ward_name) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [active]);

  const filter = (list: Row[]) => {
    const s = q.trim().toLowerCase();
    if (!s) return list;
    return list.filter((r) => `${r.patient?.full_name} ${r.patient?.mrn} ${r.ward_name} ${r.bed_number}`.toLowerCase().includes(s));
  };

  async function continueCare(encounterId: string) {
    const { error } = await supabase.from("hospital_encounters").update({ stage: "doctor", status: "open" } as never).eq("id", encounterId);
    if (error) { toast.error(error.message); return; }
    void navigate({ to: "/hospital-doctor" });
  }

  async function setStatus(id: string, status: AdmissionStatus) {
    const { error } = await supabase
      .from("hospital_admissions")
      .update({ status, discharged_at: status === "discharged" ? new Date().toISOString() : null })
      .eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(status === "discharged" ? "Patient discharged" : "Status updated");
    void load();
  }

  const stats = [
    { label: "Currently admitted", value: active.filter((r) => r.status === "admitted").length, icon: BedDouble },
    { label: "Under observation", value: active.filter((r) => r.status === "observation").length, icon: Eye },
    { label: "Admitted today", value: admittedToday, icon: Users },
    { label: "Discharged today", value: dischargedToday, icon: LogOut },
    { label: "Average stay (days)", value: avgStay, icon: Clock },
    { label: "Visits completed today", value: counts.completedToday, icon: Activity },
  ];
  const flow = [
    { label: "Waiting for vitals", value: counts.triage },
    { label: "With the doctor", value: counts.doctor },
    { label: "Lab & radiology", value: counts.diagnostics },
    { label: "Pharmacy", value: counts.pharmacy },
    { label: "Billing", value: counts.billing },
    { label: "Injections due", value: counts.injections },
    { label: "On oxygen / ordered", value: counts.oxygen },
  ];
  const maxFlow = Math.max(1, ...flow.map((f) => f.value));

  const list = (items: Row[], showActions: boolean) =>
    items.length === 0 ? (
      <p className="p-4 text-sm text-muted-foreground">No patients here.</p>
    ) : (
      <ul className="divide-y">
        {items.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <div>
              <div className="flex items-center gap-2 font-medium">
                {r.patient?.full_name ?? "Patient"} <span className="text-xs text-muted-foreground">{r.patient?.mrn}</span>
                <AdmissionStatusBadge status={r.status} />
              </div>
              <p className="text-xs text-muted-foreground">
                {r.ward_name} · Bed {r.bed_number} · {r.attending_doctor} · {r.admission_reason} ·{" "}
                {r.discharged_at ? `stayed ${days(r.admitted_at, r.discharged_at)} day(s)` : `day ${days(r.admitted_at) + 1}`}
              </p>
            </div>
            {showActions ? (
              <div className="flex gap-1">
                {r.status === "observation" ? <Button size="sm" variant="outline" onClick={() => void setStatus(r.id, "admitted")}>Admit</Button> : null}
                {r.encounter_id ? <Button size="sm" onClick={() => void continueCare(r.encounter_id!)}>Prescribe / order labs</Button> : null}
                <Button size="sm" variant="outline" onClick={() => void setStatus(r.id, "discharged")}>Discharge</Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    );

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Admissions & wards"
      description="Attend to admitted patients and see the whole hospital workflow at a glance."
      allowed={["doctor", "nurse"]}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">{s.label}<s.icon className="h-4 w-4 text-primary" /></div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-foreground">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Hospital workflow right now</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {flow.map((f) => (
              <div key={f.label}>
                <div className="flex justify-between text-sm"><span>{f.label}</span><span className="font-semibold tabular-nums">{f.value}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(f.value / maxFlow) * 100}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Ward occupancy</CardTitle></CardHeader>
          <CardContent>
            {wards.length === 0 ? <p className="text-sm text-muted-foreground">No patients on the wards.</p> : (
              <ul className="space-y-1 text-sm">
                {wards.map(([w, n]) => (
                  <li key={w} className="flex justify-between rounded bg-secondary/50 px-3 py-2"><span>{w}</span><span className="font-semibold">{n} patient(s)</span></li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">Inpatients</CardTitle>
          <Input className="max-w-xs" placeholder="Search name, file no., ward or bed" value={q} onChange={(e) => setQ(e.target.value)} />
        </CardHeader>
        <CardContent className="p-0">
          <Tabs defaultValue="active">
            <TabsList className="mx-4">
              <TabsTrigger value="active">On the ward ({active.length})</TabsTrigger>
              <TabsTrigger value="discharged">Discharged ({discharged.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="active">{list(filter(active), true)}</TabsContent>
            <TabsContent value="discharged">{list(filter(discharged), false)}</TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">To admit a new patient, open their record below and click "Admit Patient".</p>
      <PatientChartLookup hospitalId={hospitalId} />
    </HospitalPortalShell>
  );
}
