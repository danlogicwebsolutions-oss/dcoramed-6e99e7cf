import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { PatientChartLookup } from "@/components/hospital/patient-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { HeartPulse } from "lucide-react";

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

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data } = await supabase
      .from("hospital_encounters")
      .select("id, chief_complaint, created_at, patient:hospital_patients(mrn, full_name, gender, date_of_birth)")
      .eq("hospital_id", hospitalId)
      .eq("status", "open")
      .eq("stage", "triage")
      .order("created_at");
    setRows((data ?? []) as unknown as Row[]);
  }, [hospitalId]);

  useEffect(() => { void load(); }, [load]);

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Triage & vitals"
      description="Take vitals for every waiting patient, then send them into the doctor's queue."
      allowed={["nurse"]}
    >
      {rows.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No patients waiting for triage.</CardContent></Card>
      ) : null}
      <div className="space-y-4">
        {rows.map((r) => (
          <TriageCard key={r.id} row={r} hospitalId={hospitalId!} userId={user?.id ?? null} onDone={load} />
        ))}
      </div>
      <PatientChartLookup hospitalId={hospitalId} />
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
    <Card>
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
