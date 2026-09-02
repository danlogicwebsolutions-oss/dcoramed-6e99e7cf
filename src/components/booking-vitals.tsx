import { useEffect, useMemo, useState } from "react";
import { Activity, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

type VitalsRow = Database["public"]["Tables"]["booking_vitals"]["Row"];
type VitalsKey = Exclude<keyof VitalsRow, "id" | "booking_id" | "patient_id" | "recorded_by" | "recorder_role" | "recorded_at" | "created_at" | "updated_at">;

type Field = {
  key: VitalsKey;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  multiline?: boolean;
};

const fields: Field[] = [
  { key: "systolic_bp", label: "Systolic BP", unit: "mmHg", min: 40, max: 300 },
  { key: "diastolic_bp", label: "Diastolic BP", unit: "mmHg", min: 20, max: 200 },
  { key: "pulse_bpm", label: "Pulse", unit: "bpm", min: 20, max: 250 },
  { key: "respiratory_rate", label: "Respiratory rate", unit: "breaths/min", min: 5, max: 80 },
  { key: "temperature_c", label: "Temperature", unit: "°C", min: 25, max: 45, step: 0.1 },
  { key: "spo2_percent", label: "Oxygen saturation", unit: "%", min: 40, max: 100 },
  { key: "blood_glucose_mmol", label: "Blood glucose", unit: "mmol/L", min: 0, max: 50, step: 0.1 },
  { key: "pain_score", label: "Pain score", unit: "/10", min: 0, max: 10 },
  { key: "height_cm", label: "Height", unit: "cm", min: 20, max: 260, step: 0.1 },
  { key: "weight_kg", label: "Weight", unit: "kg", min: 1, max: 500, step: 0.1 },
  { key: "muac_cm", label: "MUAC", unit: "cm", min: 1, max: 100, step: 0.1 },
  { key: "head_circumference_cm", label: "Head circumference", unit: "cm", min: 10, max: 100, step: 0.1 },
  { key: "blood_group", label: "Blood group" },
  { key: "urinalysis", label: "Urinalysis", multiline: true },
  { key: "allergies", label: "Allergies", multiline: true },
  { key: "current_medications", label: "Current medications", multiline: true },
  { key: "notes", label: "Clinical notes", multiline: true },
];

const emptyForm = Object.fromEntries(fields.map((field) => [field.key, ""])) as Record<VitalsKey, string>;

export function BookingVitals({ bookingId, patientId, hasAssignedNurse }: { bookingId: string; patientId: string | null; hasAssignedNurse: boolean }) {
  const { user, hasRole } = useAuth();
  const canEdit = hasRole("doctor") || hasRole("nurse") || hasRole("platform_admin");
  const [vitals, setVitals] = useState<VitalsRow | null>(null);
  const [form, setForm] = useState<Record<VitalsKey, string>>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void supabase.from("booking_vitals").select("*").eq("booking_id", bookingId).maybeSingle().then(({ data, error }) => {
      if (cancelled) return;
      if (error) toast.error("Vitals could not be loaded.");
      const row = data as VitalsRow | null;
      setVitals(row);
      if (row) {
        setForm(Object.fromEntries(fields.map((field) => [field.key, row[field.key] == null ? "" : String(row[field.key])])) as Record<VitalsKey, string>);
      }
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [bookingId]);

  const hasValues = useMemo(() => fields.some((field) => form[field.key].trim() !== ""), [form]);

  async function save() {
    if (!user || !canEdit || !hasValues) return;
    setSaving(true);
    const values = Object.fromEntries(fields.map((field) => {
      const value = form[field.key].trim();
      return [field.key, value === "" ? null : field.unit ? Number(value) : value];
    }));
    const payload = {
      ...values,
      booking_id: bookingId,
      patient_id: patientId,
      recorded_by: user.id,
      recorder_role: hasRole("nurse") ? "nurse" : hasRole("doctor") ? "doctor" : "platform_admin",
      recorded_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from("booking_vitals").upsert(payload, { onConflict: "booking_id" }).select("*").single();
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setVitals(data as VitalsRow);
    toast.success("Patient vitals saved");
  }

  if (loading) return <div className="glass-panel rounded-2xl p-6 text-sm text-muted-foreground">Loading patient vitals…</div>;

  return (
    <section className="glass-panel rounded-2xl p-6 space-y-5" aria-labelledby="booking-vitals-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="booking-vitals-title" className="flex items-center gap-2 font-semibold text-primary">
            <Activity className="h-4 w-4 text-accent" aria-hidden="true" /> Patient vitals
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {vitals ? `Recorded ${new Date(vitals.recorded_at).toLocaleString()}` : hasAssignedNurse ? "Awaiting measurements from the assigned nurse." : "No measurements have been recorded yet."}
          </p>
        </div>
        {canEdit && <span className="text-xs font-medium text-accent">Care team entry</span>}
      </div>

      {canEdit ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {fields.filter((field) => !field.multiline).map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label htmlFor={`vital-${field.key}`}>{field.label}{field.unit ? ` (${field.unit})` : ""}</Label>
                <Input
                  id={`vital-${field.key}`}
                  type={field.unit ? "number" : "text"}
                  inputMode={field.unit ? "decimal" : undefined}
                  min={field.min}
                  max={field.max}
                  step={field.step ?? 1}
                  value={form[field.key]}
                  onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
                />
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {fields.filter((field) => field.multiline).map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label htmlFor={`vital-${field.key}`}>{field.label}</Label>
                <Textarea id={`vital-${field.key}`} value={form[field.key]} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} />
              </div>
            ))}
          </div>
          <Button onClick={save} disabled={saving || !hasValues}>
            <Save className="h-4 w-4" aria-hidden="true" /> {saving ? "Saving…" : vitals ? "Update vitals" : "Save vitals"}
          </Button>
        </>
      ) : vitals ? (
        <Table>
          <TableBody>
            {fields.filter((field) => vitals[field.key] != null && String(vitals[field.key]).trim() !== "").map((field) => (
              <TableRow key={field.key}>
                <TableCell className="font-medium text-primary">{field.label}</TableCell>
                <TableCell className="text-right">{String(vitals[field.key])}{field.unit ? ` ${field.unit}` : ""}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="rounded-xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">Vitals will appear here after a member of your care team records them.</p>
      )}
    </section>
  );
}