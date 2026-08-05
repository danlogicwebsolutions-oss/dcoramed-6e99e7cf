import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ClipboardList, Download, Lock } from "lucide-react";
import { downloadConsultSummaryPdf } from "@/lib/pdf";
import { DiagnosisSearch } from "@/components/clinical-search";

type Note = {
  id?: string;
  presenting_complaint: string;
  examination_findings: string;
  assessment: string;
  plan: string;
  follow_up: string;
  finalized_at: string | null;
};

const EMPTY: Note = {
  presenting_complaint: "", examination_findings: "", assessment: "", plan: "", follow_up: "", finalized_at: null,
};

export function ConsultNotes({
  bookingId, isProvider, providerUserId, patientUserId, patientName, providerName, scheduledAt,
}: {
  bookingId: string;
  isProvider: boolean;
  providerUserId: string | null;
  patientUserId: string | null;
  patientName: string;
  providerName: string;
  scheduledAt?: string | null;
}) {
  const [note, setNote] = useState<Note>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("consultation_notes").select("*").eq("booking_id", bookingId).maybeSingle();
      if (data) setNote({ ...EMPTY, ...(data as any) });
    })();
  }, [bookingId]);

  async function save(finalize: boolean) {
    if (!isProvider || !providerUserId) return;
    setSaving(true);
    const payload = {
      booking_id: bookingId,
      provider_user_id: providerUserId,
      patient_user_id: patientUserId,
      presenting_complaint: note.presenting_complaint || null,
      examination_findings: note.examination_findings || null,
      assessment: note.assessment || null,
      plan: note.plan || null,
      follow_up: note.follow_up || null,
      finalized_at: finalize ? new Date().toISOString() : null,
    };
    const { data, error } = note.id
      ? await supabase.from("consultation_notes").update(payload).eq("id", note.id).select("*").maybeSingle()
      : await supabase.from("consultation_notes").insert(payload).select("*").maybeSingle();
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    if (data) setNote({ ...EMPTY, ...(data as any) });
    toast.success(finalize ? "Consultation note finalized" : "Draft saved");
  }

  const locked = Boolean(note.finalized_at);

  return (
    <div className="bg-card rounded-2xl border border-border shadow-soft p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-primary flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-accent" /> Consultation Notes
        </h2>
        {locked ? (
          <Badge variant="outline" className="gap-1"><Lock className="h-3 w-3" /> Finalized</Badge>
        ) : (
          <Badge variant="outline">Draft</Badge>
        )}
      </div>

      {(["presenting_complaint", "examination_findings", "assessment", "plan", "follow_up"] as const).map((field) => (
        <div key={field}>
          <label className="text-sm text-muted-foreground capitalize">{field.replace(/_/gu, " ")}</label>
          {field === "assessment" && (
            <div className="mb-2 space-y-1">
              <div className="text-xs text-muted-foreground">Diagnosis (ICD-10 lookup)</div>
              <DiagnosisSearch
                value=""
                disabled={!isProvider || locked}
                onSelect={(d) =>
                  setNote((n) => ({
                    ...n,
                    assessment: `${n.assessment ? `${n.assessment.replace(/\s*$/u, "")}\n` : ""}${d.title} (ICD-10 ${d.code})`,
                  }))
                }
              />
            </div>
          )}
          <Textarea
            rows={field === "presenting_complaint" ? 2 : 3}
            value={note[field]}
            disabled={!isProvider || locked}
            onChange={(e) => setNote({ ...note, [field]: e.target.value })}
          />
        </div>
      ))}

      <div className="flex flex-wrap gap-3">
        {isProvider && !locked && (
          <>
            <Button variant="outline" onClick={() => save(false)} disabled={saving}>Save draft</Button>
            <Button onClick={() => save(true)} disabled={saving}>Finalize note</Button>
          </>
        )}
        <Button
          variant="outline"
          onClick={() => downloadConsultSummaryPdf(patientName, {
            bookingId, providerName, scheduledAt: scheduledAt ?? null,
            finalizedAt: note.finalized_at,
            presentingComplaint: note.presenting_complaint,
            examinationFindings: note.examination_findings,
            assessment: note.assessment,
            plan: note.plan,
            followUp: note.follow_up,
          })}
        >
          <Download className="h-4 w-4" /> Download summary (PDF)
        </Button>
      </div>
    </div>
  );
}
