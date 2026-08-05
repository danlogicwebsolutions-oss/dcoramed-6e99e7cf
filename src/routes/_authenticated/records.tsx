import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { logMedicalAccess } from "@/lib/access-log.functions";
import { getOrCreatePatient } from "@/lib/patient-record.functions";
import { PatientDocumentLibrary } from "@/components/patient-document-library";

export const Route = createFileRoute("/_authenticated/records")({
  head: () => ({ meta: [{ title: "My Health Records — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: RecordsPage,
});

const KINDS = ["note", "diagnosis", "vitals", "allergy", "medication", "attachment"] as const;
type Kind = (typeof KINDS)[number];
type EHR = { id: string; kind: Kind; title: string; content: any; created_at: string; provider_id: string | null };

function RecordsPage() {
  const { user } = useAuth();
  const logAccess = useServerFn(logMedicalAccess);
  const ensurePatientFn = useServerFn(getOrCreatePatient);
  const [patientId, setPatientId] = useState<string | null>(null);
  const [records, setRecords] = useState<EHR[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<{ kind: Kind; title: string; body: string }>({ kind: "note", title: "", body: "" });

  async function ensurePatient(_uid: string) {
    try {
      const { id } = await ensurePatientFn({
        data: { fullName: user?.user_metadata?.full_name as string | undefined },
      });
      return id;
    } catch (e: any) {
      toast.error(e?.message ?? "We couldn't open your health record file.");
      return null;
    }
  }

  async function load() {
    if (!user) return;
    const pid = await ensurePatient(user.id);
    if (!pid) { setLoading(false); return; }
    setPatientId(pid);
    const { data } = await supabase.from("ehr_records").select("*").eq("patient_id", pid).order("created_at", { ascending: false });
    setRecords((data as EHR[]) ?? []);
    setLoading(false);
    logAccess({ data: { resource: "medical_records", patientId: pid, purpose: "Opened medical record file" } }).catch(() => {});
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.id]);

  async function addRecord() {
    if (!patientId || !draft.title) return;
    const { error } = await supabase.from("ehr_records").insert({
      patient_id: patientId, kind: draft.kind, title: draft.title,
      content: { body: draft.body }, created_by: user!.id,
    });
    if (error) return toast.error(error.message);
    toast.success("Record added");
    setDraft({ kind: "note", title: "", body: "" });
    load();
  }

  if (loading) return <div className="p-6 text-muted-foreground">Loading…</div>;

  return (
    <div className="premium-backdrop min-h-screen">
     <div className="mx-auto max-w-4xl p-6 space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
          <FileText className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Personal EHR</div>
          <h1 className="text-2xl md:text-3xl font-bold gradient-text">My Health Records</h1>
          <p className="text-xs text-muted-foreground mt-1">Only you and providers you have booked can view these entries. Platform admins cannot.</p>
        </div>
        <Badge variant="outline"><ShieldCheck className="h-3 w-3 mr-1" /> NDPA-protected</Badge>
      </div>

      <Card className="glass-panel border-0">
        <CardHeader><CardTitle className="text-base">Add an entry</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-4 items-start">
          <div>
            <Label>Type</Label>
            <Select value={draft.kind} onValueChange={(v) => setDraft({ ...draft, kind: v as Kind })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{KINDS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-3">
            <Label>Title</Label>
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Penicillin allergy" />
          </div>
          <div className="sm:col-span-4">
            <Label>Details</Label>
            <Textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={3} />
          </div>
          <div className="sm:col-span-4 flex justify-end">
            <Button onClick={addRecord} disabled={!draft.title}><Plus className="h-4 w-4" /> Add record</Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {user && <div className="pb-2"><PatientDocumentLibrary userId={user.id} patientId={patientId} /></div>}
        {records.length === 0 ? (
          <Card className="glass-panel border-0"><CardContent className="p-6 text-sm text-muted-foreground">No records yet.</CardContent></Card>
        ) : records.map((r) => (
          <Card key={r.id} className="glass-panel border-0">
            <CardHeader className="pb-2 flex flex-row justify-between items-start">
              <div>
                <CardTitle className="text-sm">{r.title}</CardTitle>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {new Date(r.created_at).toLocaleString()} · {r.provider_id ? "Provider entry" : "Self-reported"}
                </div>
              </div>
              <Badge variant="secondary">{r.kind}</Badge>
            </CardHeader>
            {r.content?.body && (
              <CardContent className="text-sm whitespace-pre-wrap">{r.content.body}</CardContent>
            )}
          </Card>
        ))}
      </div>
     </div>
    </div>
  );
}