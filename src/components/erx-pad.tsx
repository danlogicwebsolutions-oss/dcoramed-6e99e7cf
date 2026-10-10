import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MedicationSearch, DOSE_UNITS, DOSE_AMOUNTS, FREQUENCIES, DURATIONS } from "@/components/clinical-search";
import { SelectOrCustom } from "@/components/select-or-custom";
import { ArrowDown, ArrowUp, FileDown, History, PenLine, Pencil, ShieldAlert, Trash2, X } from "lucide-react";
import {
  CONTROLLED_TERMS, EMPTY_RX_LINE, type RxLine, doseText, formatRxLine,
  isControlled, medicationLabel, moveItem, validateRxLine,
} from "@/lib/erx";
import { downloadErxPdf } from "@/lib/pdf";

type SavedRow = {
  id: string;
  rx_version: number;
  line_order: number;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string | null;
  status: string;
  superseded_at: string | null;
  created_at: string;
};

type Props = {
  bookingId: string;
  booking: any;
  patient: any;
  provider: any;
  providerUserId: string | null;
  currentUserId: string | null;
  isProvider: boolean;
};

export function ErxPad({ bookingId, booking, patient, provider, currentUserId, isProvider }: Props) {
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<RxLine[]>([]);
  const [draft, setDraft] = useState<RxLine>(EMPTY_RX_LINE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState<SavedRow[]>([]);

  const loadHistory = useCallback(async () => {
    const { data } = await supabase
      .from("prescriptions")
      .select("id, rx_version, line_order, medication, dosage, frequency, duration, instructions, status, superseded_at, created_at")
      .eq("booking_id", bookingId)
      .order("rx_version", { ascending: false })
      .order("line_order", { ascending: true });
    setHistory((data ?? []) as SavedRow[]);
  }, [bookingId]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  function resetDraft() {
    setDraft(EMPTY_RX_LINE);
    setErrors({});
    setEditingIndex(null);
  }

  function commitDraft() {
    const found = validateRxLine(draft);
    if (Object.keys(found).length) {
      setErrors(found);
      toast.error("Fix the highlighted fields before adding this medicine");
      return;
    }
    if (isControlled(draft)) {
      toast.error("Regulation violation: controlled narcotics cannot be prescribed via telemedicine. Refer the patient for an in-person review.", { duration: 7000 });
      return;
    }
    const duplicate = lines.some((l, i) => i !== editingIndex && l.drug.toLowerCase() === draft.drug.toLowerCase());
    if (duplicate) {
      toast.error(`${draft.drug} is already on this prescription`);
      return;
    }
    setLines((prev) => (editingIndex === null
      ? [...prev, draft]
      : prev.map((l, i) => (i === editingIndex ? draft : l))));
    toast.success(editingIndex === null ? "Medicine added" : "Medicine updated");
    resetDraft();
  }

  const nextVersion = (history[0]?.rx_version ?? 0) + 1;

  async function saveErx() {
    if (!currentUserId || !booking || !lines.length) return;
    setSaving(true);
    try {
      const version = nextVersion;
      const rows = lines.map((l, i) => ({
        booking_id: bookingId,
        patient_id: booking.patient_id,
        provider_id: booking.provider_id,
        patient_user_id: patient?.user_id ?? null,
        provider_user_id: currentUserId,
        rx_group_id: bookingId,
        rx_version: version,
        line_order: i + 1,
        medication: medicationLabel(l),
        dosage: doseText(l),
        frequency: l.frequency,
        duration: l.duration,
        instructions: [l.notes, notes].filter(Boolean).join(" · ") || null,
        is_controlled: false,
        status: "active",
      }));

      const { error } = await supabase.from("prescriptions").insert(rows);
      if (error) throw new Error(error.message);

      // Older versions of this consultation's eRx become read-only history.
      if (version > 1) {
        await supabase
          .from("prescriptions")
          .update({ status: "superseded", superseded_at: new Date().toISOString() })
          .eq("booking_id", bookingId)
          .lt("rx_version", version)
          .is("superseded_at", null);
      }

      toast.success(`Prescription v${version} signed and saved to the patient record`);
      setLines([]);
      resetDraft();
      await loadHistory();
    } catch (e: any) {
      toast.error(e?.message ?? "Could not save the prescription");
    } finally {
      setSaving(false);
    }
  }

  const versions = Array.from(new Set(history.map((h) => h.rx_version))).sort((a, b) => b - a);

  function printVersion(version: number) {
    const rows = history.filter((h) => h.rx_version === version);
    if (!rows.length) return;
    downloadErxPdf({
      bookingId,
      version,
      issuedAt: rows[0].created_at,
      patientName: patient?.full_name ?? "Patient",
      patientNumber: patient?.profile_number ?? null,
      providerName: provider?.full_name ?? "Provider",
      providerFolio: provider?.mdcn_folio ?? provider?.medical_director_mdcn ?? null,
      clinicalNotes: rows[0].instructions ?? null,
      superseded: rows.every((r) => r.superseded_at),
      lines: rows.map((r) => ({
        medication: r.medication, dosage: r.dosage, frequency: r.frequency,
        duration: r.duration, instructions: r.instructions,
      })),
    });
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-soft p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-semibold text-primary flex items-center gap-2">
          <PenLine className="h-5 w-5 text-accent" /> E-Prescription Pad
        </h2>
        <Badge className="bg-accent/10 text-accent border border-accent/30">
          {isProvider ? `Next version: v${nextVersion}` : "Read-only"}
        </Badge>
      </div>

      {isProvider && (
        <>
          <div>
            <label className="text-sm text-muted-foreground">Clinical notes (attached to every line)</label>
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Presenting complaint, examination findings, plan..." />
          </div>

          <div className="grid gap-3 rounded-xl border border-border bg-secondary/40 p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {editingIndex === null ? "Add medicine" : `Editing medicine #${editingIndex + 1}`}
              </div>
              {editingIndex !== null && (
                <Button type="button" size="sm" variant="ghost" onClick={resetDraft}>
                  <X className="h-3 w-3" /> Cancel edit
                </Button>
              )}
            </div>

            <div>
              <div className="text-xs text-muted-foreground mb-1">Drug name</div>
              <MedicationSearch
                value={draft.drug}
                onSelect={(m) => {
                  setDraft((d) => ({ ...d, drug: m.drugName, generic: m.genericName, form: m.form }));
                  setErrors((e) => ({ ...e, drug: "" }));
                }}
              />
              {draft.generic && <div className="mt-1 text-[11px] text-muted-foreground">{draft.generic} · {draft.form}</div>}
              {errors.drug && <FieldError message={errors.drug} />}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Dose</div>
                <div className="flex gap-2">
                  <SelectOrCustom
                    ariaLabel="Dose amount"
                    inputMode="decimal"
                    placeholder="e.g. 500"
                    className="flex-1"
                    value={draft.doseValue}
                    onChange={(v) => setDraft((d) => ({ ...d, doseValue: v.replace(/[^\d.]/g, "") }))}
                    items={DOSE_AMOUNTS.map((a) => ({ value: a, label: `${a} ${draft.doseUnit}` }))}
                  />
                  <Select value={draft.doseUnit} onValueChange={(v) => setDraft((d) => ({ ...d, doseUnit: v }))}>
                    <SelectTrigger className="w-36"><SelectValue placeholder="Unit" /></SelectTrigger>
                    <SelectContent>{DOSE_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                {(errors.doseValue || errors.doseUnit) && <FieldError message={errors.doseValue || errors.doseUnit} />}
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Frequency</div>
                <Select value={draft.frequency} onValueChange={(v) => setDraft((d) => ({ ...d, frequency: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select frequency" /></SelectTrigger>
                  <SelectContent>{FREQUENCIES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
                {errors.frequency && <FieldError message={errors.frequency} />}
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Period / duration</div>
                <Select value={draft.duration} onValueChange={(v) => setDraft((d) => ({ ...d, duration: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select duration" /></SelectTrigger>
                  <SelectContent>{DURATIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
                {errors.duration && <FieldError message={errors.duration} />}
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Directions (optional)</div>
                <Input
                  value={draft.notes}
                  onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
                  placeholder="e.g. after meals"
                />
                {errors.notes && <FieldError message={errors.notes} />}
              </div>
            </div>

            <div>
              <Button type="button" onClick={commitDraft}>
                {editingIndex === null ? "Add to prescription" : "Save changes"}
              </Button>
            </div>
          </div>

          {lines.length > 0 && (
            <ol className="space-y-2">
              {lines.map((l, i) => (
                <li key={`${l.drug}-${i}`} className="rounded-xl border border-border bg-secondary/50 px-3 py-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{i + 1}. {formatRxLine(l)}</div>
                    {l.notes && <div className="text-xs text-muted-foreground">{l.notes}</div>}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button size="icon" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => setLines((p) => moveItem(p, i, i - 1))}><ArrowUp className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" aria-label="Move down" disabled={i === lines.length - 1} onClick={() => setLines((p) => moveItem(p, i, i + 1))}><ArrowDown className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => { setDraft(l); setEditingIndex(i); setErrors({}); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" aria-label="Remove" onClick={() => { setLines((p) => p.filter((_, j) => j !== i)); if (editingIndex === i) resetDraft(); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </li>
              ))}
            </ol>
          )}

          <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-xs text-destructive">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            Controlled narcotics ({CONTROLLED_TERMS.slice(0, 5).join(", ")}, …) cannot be prescribed via this platform under MDCN Telemedicine Guidelines.
          </div>

          <Button onClick={saveErx} disabled={saving || lines.length === 0} className="shadow-clinical">
            <PenLine className="h-4 w-4" /> {saving ? "Saving…" : `Sign & issue prescription v${nextVersion}`}
          </Button>
        </>
      )}

      <div className="space-y-3 border-t border-border pt-4">
        <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
          <History className="h-4 w-4 text-accent" /> Saved prescriptions for this consultation
        </h3>
        {versions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No prescription has been issued for this consultation yet.</p>
        ) : versions.map((v) => {
          const rows = history.filter((h) => h.rx_version === v);
          const superseded = rows.every((r) => r.superseded_at);
          return (
            <div key={v} className="rounded-xl border border-border p-4 space-y-2">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Badge variant={superseded ? "outline" : "default"}>Version {v}</Badge>
                  {superseded
                    ? <span className="text-xs text-muted-foreground">Superseded {new Date(rows[0].superseded_at!).toLocaleString()}</span>
                    : <span className="text-xs text-accent">Current</span>}
                  <span className="text-xs text-muted-foreground">· Issued {new Date(rows[0].created_at).toLocaleString()}</span>
                </div>
                <Button size="sm" variant="outline" onClick={() => printVersion(v)}>
                  <FileDown className="h-4 w-4" /> Print / PDF
                </Button>
              </div>
              <ol className="text-sm space-y-1 list-decimal list-inside">
                {rows.map((r) => (
                  <li key={r.id}>
                    {r.medication} — {r.dosage} · {r.frequency} · {r.duration}
                    {r.instructions ? <span className="text-muted-foreground"> · {r.instructions}</span> : null}
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
        <p className="text-[11px] text-muted-foreground">
          Every issue and revision is written to the append-only clinical audit trail with the prescriber, timestamp and before/after values.
        </p>
      </div>
    </div>
  );
}

function FieldError({ message }: { message: string }) {
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}
