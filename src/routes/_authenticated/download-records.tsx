import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, Pill, FlaskConical, Stethoscope, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  downloadPrescriptionsPdf, downloadLabResultsPdf,
  downloadVisitSummaryPdf, downloadRecordsPdf,
} from "@/lib/pdf";

export const Route = createFileRoute("/_authenticated/download-records")({
  head: () => ({ meta: [
    { title: "Download my records (PDF) — D-Coramed" },
    { name: "robots", content: "noindex" },
  ]}),
  component: DownloadRecords,
});

function DownloadRecords() {
  const { user, profile } = useAuth();
  const [patientId, setPatientId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const name = profile?.full_name ?? user?.email ?? "Patient";

  useEffect(() => {
    if (!user) return;
    supabase.from("patients").select("id").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => setPatientId(data?.id ?? null));
  }, [user?.id]);

  async function run(kind: "prescriptions" | "labs" | "visits" | "records") {
    if (!user) return;
    setBusy(kind);
    try {
      // Fetch RLS-scoped immutable audit trail for this patient (best-effort; may be empty)
      const auditFor = async (entityTypes: string[]) => {
        const { data } = await supabase
          .from("clinical_audit_logs")
          .select("action, entity_type, entity_id, actor_role, booking_id, created_at")
          .eq("patient_user_id", user.id)
          .in("entity_type", entityTypes)
          .order("created_at", { ascending: false })
          .limit(200);
        return data ?? [];
      };

      if (kind === "prescriptions") {
        const { data, error } = await supabase.from("prescriptions")
          .select("*, providers(full_name)")
          .eq("patient_user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) throw error;
        downloadPrescriptionsPdf(name, data ?? [], await auditFor(["prescription"]));
      } else if (kind === "labs") {
        const { data, error } = await supabase.from("lab_orders")
          .select("*")
          .eq("patient_user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) throw error;
        downloadLabResultsPdf(name, data ?? [], await auditFor(["lab_order"]));
      } else if (kind === "visits") {
        if (!patientId) throw new Error("No patient profile yet");
        const { data, error } = await supabase.from("bookings")
          .select("*, providers(full_name)")
          .eq("patient_id", patientId)
          .order("created_at", { ascending: false });
        if (error) throw error;
        downloadVisitSummaryPdf(name, data ?? [], await auditFor(["booking", "consult_message", "consultation_log"]));
      } else {
        if (!patientId) throw new Error("No patient profile yet");
        const { data, error } = await supabase.from("ehr_records")
          .select("*")
          .eq("patient_id", patientId)
          .order("created_at", { ascending: false });
        if (error) throw error;
        downloadRecordsPdf(name, data ?? [], await auditFor(["ehr_record"]));
      }
      toast.success("PDF downloaded");
    } catch (e: any) {
      toast.error(e?.message ?? "Download failed");
    } finally {
      setBusy(null);
    }
  }

  const tiles = [
    { key: "prescriptions" as const, icon: Pill,        title: "Prescription history",  desc: "Every medication your D-Coramed providers have issued." },
    { key: "labs" as const,          icon: FlaskConical,title: "Laboratory results",    desc: "Requested tests, clinical notes, and posted results." },
    { key: "visits" as const,        icon: Stethoscope, title: "Visit summary",         desc: "All bookings with provider, schedule, status and payment." },
    { key: "records" as const,       icon: FileText,    title: "Personal health records",desc: "Your self-entered allergies, vitals, diagnoses and notes." },
  ];

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Download className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-semibold text-primary">Download my records</h1>
        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-accent/10 text-accent text-[11px] px-2 py-0.5">
          <ShieldCheck className="h-3 w-3" /> RLS-scoped to you
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Row-level security ensures only your own rows are queried — even if this page is inspected. PDFs are generated in your browser and never leave your device unless you share them.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {tiles.map((t) => (
          <Card key={t.key}>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><t.icon className="h-4 w-4 text-accent" />{t.title}</CardTitle>
              <CardDescription>{t.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => run(t.key)} disabled={busy === t.key}>
                <Download className="h-4 w-4" /> {busy === t.key ? "Preparing…" : "Download PDF"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}