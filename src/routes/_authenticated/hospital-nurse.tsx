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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { HeartPulse } from "lucide-react";
import { Clock3, Users, ClipboardCheck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DepartmentDashboard } from "@/components/hospital/department-dashboard";

export const Route = createFileRoute("/_authenticated/hospital-nurse")({
  head: () => ({
    meta: [
      { title: "Hospital Triage & Vitals — D-Coramed" },
      { name: "description", content: "Nurse triage station: record patient vitals, capture triage notes and move patients to the doctor's queue." },
      { property: "og:title", content: "Hospital Triage & Vitals — D-Coramed" },
      { property: "og:description", content: "Record vitals and move patients into the doctor's queue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NurseStation,
});

type Row = {
  id: string;
  chief_complaint: string | null;
  created_at: string;
  patient: { mrn: string; full_name: string; gender: string | null; date_of_birth: string | null } | null;
};

const VITAL_FIELDS = [
  { key: "temperature_c", label: "Temperature (°C)" },
  { key: "pulse_bpm", label: "Pulse (bpm)" },
  { key: "respiratory_rate", label: "Respiratory rate" },
  { key: "systolic_bp", label: "Systolic BP" },
  { key: "diastolic_bp", label: "Diastolic BP" },
  { key: "spo2_percent", label: "SpO₂ (%)" },
  { key: "weight_kg", label: "Weight (kg)" },
  { key: "height_cm", label: "Height (cm)" },
  { key: "blood_glucose_mmol", label: "Glucose (mmol/L)" },
  { key: "pain_score", label: "Pain score (0-10)" },
  { key: "muac_cm", label: "MUAC (cm)" },
] as const;

function NurseStation() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const [rows, setRows] = useState<Row[]>([]);
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data, error } = await supabase
      .from("hospital_encounters")
      .select("id, chief_complaint, created_at, patient:hospital_patients(mrn, full_name, gender, date_of_birth)")
      .eq("hospital_id", hospitalId)
      .eq("status", "open")
      .eq("stage", "triage")
      .order("created_at");
    setLoading(false);
    if (error) { setLoadError("Could not load the triage queue."); return; }
    setLoadError(null);
    setRows((data ?? []) as unknown as Row[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!hospitalId) return;
    const channel = supabase.channel(`nurse-dashboard-${hospitalId}`).on("postgres_changes", { event: "*", schema: "public", table: "hospital_encounters", filter: `hospital_id=eq.${hospitalId}` }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [hospitalId, load]);

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Triage & vitals"
      description="Take vitals for every waiting patient, then send them into the doctor's queue."
      allowed={["nurse"]}
    >
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList><TabsTrigger value="dashboard">Dashboard</TabsTrigger><TabsTrigger value="triage">Triage & vitals ({rows.length})</TabsTrigger></TabsList>
        <TabsContent value="dashboard" className="mt-5"><DepartmentDashboard title="Nursing dashboard" loading={loading} error={loadError} onRetry={() => void load()} metrics={[
          { label: "Awaiting triage", count: rows.length, detail: "Open patients in the nurse queue", icon: HeartPulse, onOpen: () => setTab("triage") },
          { label: "Today's waiting visits", count: rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length, detail: "Opened today and awaiting triage", icon: Clock3, onOpen: () => setTab("triage") },
          { label: "Patients waiting", count: rows.length, detail: "Current triage worklist", icon: Users, onOpen: () => setTab("triage") },
          { label: "Complaints to assess", count: rows.filter((r) => Boolean(r.chief_complaint)).length, detail: "Waiting visits with a recorded complaint", icon: ClipboardCheck, onOpen: () => setTab("triage") },
        ]} tasks={rows.slice(0, 6).map((r) => ({ id: r.id, title: `${r.patient?.full_name ?? "Patient"} · ${r.patient?.mrn ?? ""}`, detail: r.chief_complaint ?? "Vitals and triage pending", onOpen: () => { setTab("triage"); requestAnimationFrame(() => document.getElementById(`triage-${r.id}`)?.scrollIntoView({ block: "start" })); } }))} /></TabsContent>
        <TabsContent value="triage" className="mt-5">
      {rows.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No patients waiting for triage.</CardContent></Card>
      ) : null}
      <div className="space-y-4">
        {rows.map((r) => (
          hospitalId ? <TriageCard key={r.id} row={r} hospitalId={hospitalId} userId={user?.id ?? null} onDone={load} /> : null
        ))}
      </div>
        </TabsContent>
      </Tabs>
    </HospitalPortalShell>
  );
}

function TriageCard({ row, hospitalId, userId, onDone }: { row: Row; hospitalId: string; userId: string | null; onDone: () => Promise<void> }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(advance: boolean) {
    setBusy(true);
    const payload: Record<string, unknown> = {
      hospital_id: hospitalId,
      encounter_id: row.id,
      recorded_by: userId,
      notes: notes.trim() || null,
    };
    for (const f of VITAL_FIELDS) {
      const raw = values[f.key];
      if (raw !== undefined && raw !== "") payload[f.key] = Number(raw);
    }
    const { error } = await supabase.from("hospital_vitals").insert(payload as never);
    if (error) { setBusy(false); toast.error(error.message); return; }
    if (advance) {
      const { error: e2 } = await supabase.from("hospital_encounters").update({ stage: "doctor" }).eq("id", row.id).eq("hospital_id", hospitalId);
      if (e2) { setBusy(false); toast.error(e2.message); return; }
    }
    setBusy(false);
    toast.success(advance ? "Vitals saved — patient sent to the doctor" : "Vitals saved");
    await onDone();
  }

  return (
    <Card id={`triage-${row.id}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <HeartPulse className="h-4 w-4 text-primary" />
          {row.patient?.full_name ?? "Patient"} · {row.patient?.mrn ?? ""}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{row.chief_complaint ?? "No complaint recorded at reception."}</p>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {VITAL_FIELDS.map((f) => (
            <div key={f.key} className="space-y-1">
              <Label className="text-xs" htmlFor={`${row.id}-${f.key}`}>{f.label}</Label>
              <Input
                id={`${row.id}-${f.key}`}
                inputMode="decimal"
                value={values[f.key] ?? ""}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <div className="space-y-1">
          <Label className="text-xs" htmlFor={`${row.id}-notes`}>Triage notes</Label>
          <Textarea id={`${row.id}-notes`} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={busy} onClick={() => save(false)}>Save vitals</Button>
          <Button size="sm" disabled={busy} onClick={() => save(true)}>Save &amp; send to doctor</Button>
        </div>
      </CardContent>
    </Card>
  );
}
