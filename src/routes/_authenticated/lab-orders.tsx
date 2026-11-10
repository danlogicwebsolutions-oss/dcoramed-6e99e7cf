import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { useServerFn } from "@tanstack/react-start";
import { decideLabOrder, markSampleCollected, publishLabResult, getLabResultLink, updateLabOrder } from "@/lib/lab.functions";
import { TestPicker } from "@/components/lab/test-picker";
import { ResultEntry } from "@/components/lab/result-entry";
import { toast } from "sonner";
import { FlaskConical, Download, Loader2, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/lab-orders")({
  head: () => ({
    meta: [
      { title: "Lab Orders — D-Coramed" },
      { name: "description", content: "Order diagnostic tests, track sample collection and receive secure lab reports on D-Coramed." },
      { property: "og:title", content: "Lab Orders — D-Coramed" },
      { property: "og:description", content: "Order diagnostic tests, track sample collection and receive secure lab reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LabOrders,
});

type Order = {
  id: string;
  tests: string[];
  status: string;
  clinical_notes: string | null;
  result_notes: string | null;
  result_path: string | null;
  rejection_reason: string | null;
  accepted_at: string | null;
  sample_collected_at: string | null;
  created_at: string;
  booking_id: string | null;
  patient_user_id: string | null;
  doctor_review_note: string | null;
};

const STATUS_TONE: Record<string, string> = {
  ordered: "outline",
  accepted: "secondary",
  sample_collected: "secondary",
  completed: "default",
  rejected: "destructive",
};

function LabOrders() {
  const { user, hasRole } = useAuth();
  const isLab = hasRole("lab_admin");
  const isDoctor = hasRole("doctor") || hasRole("nurse");
  const [rows, setRows] = useState<Order[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("lab_orders")
      .select("id, tests, status, clinical_notes, result_notes, result_path, rejection_reason, accepted_at, sample_collected_at, created_at, booking_id, patient_user_id, doctor_review_note")
      .order("created_at", { ascending: false });
    setRows((data ?? []) as Order[]);
  }, []);
  useEffect(() => { load(); }, [load]);

  const decide = useServerFn(decideLabOrder);
  const collect = useServerFn(markSampleCollected);
  const publish = useServerFn(publishLabResult);
  const update = useServerFn(updateLabOrder);
  const link = useServerFn(getLabResultLink);

  async function run(id: string, fn: () => Promise<unknown>, ok: string) {
    setBusy(id);
    try { await fn(); toast.success(ok); await load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Action failed"); }
    finally { setBusy(null); }
  }

  async function uploadResult(order: Order, file: File, notes: string) {
    if (file.size > 15 * 1024 * 1024) return toast.error("Reports must be 15MB or smaller.");
    setBusy(order.id);
    try {
      const path = `${order.id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
      const { error } = await supabase.storage.from("lab-results").upload(path, file, { upsert: false });
      if (error) throw new Error(error.message);
      await publish({ data: { orderId: order.id, resultPath: path, resultNotes: notes || undefined } });
      toast.success("Report published to the patient and clinician");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally { setBusy(null); }
  }

  async function openResult(order: Order) {
    setBusy(order.id);
    try {
      const res = await link({ data: { orderId: order.id } }) as { url: string };
      window.open(res.url, "_blank", "noopener");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not open report");
    } finally { setBusy(null); }
  }

  return (
    <div className="premium-backdrop min-h-screen">
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
            <FlaskConical className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Diagnostics</div>
            <h1 className="text-2xl md:text-3xl font-bold gradient-text">
              {isLab ? "Lab Order Queue" : "Lab Orders"}
            </h1>
          </div>
        </div>

        {isDoctor && <NewOrderPanel userId={user?.id ?? null} onCreated={load} />}

        {rows.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground">
            No lab orders yet.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((r) => (
              <div key={r.id} className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold text-primary">{r.tests.join(", ")}</div>
                  <Badge variant={(STATUS_TONE[r.status] ?? "outline") as never}>{r.status.replace(/_/g, " ")}</Badge>
                </div>
                {r.clinical_notes && <p className="text-sm mt-2 text-muted-foreground">{r.clinical_notes}</p>}
                {r.rejection_reason && (
                  <p className="text-sm mt-2 text-destructive">Declined: {r.rejection_reason}</p>
                )}
                {r.result_notes && <p className="text-sm mt-2">{r.result_notes}</p>}

                {r.result_path && (
                  <Button size="sm" variant="secondary" className="mt-3" disabled={busy === r.id} onClick={() => openResult(r)}>
                    {busy === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    <span className="ml-2">View report</span>
                  </Button>
                )}

                {isLab && (
                  <>
                    {r.status !== "completed" && (
                      <LabActions
                        order={r}
                        busy={busy === r.id}
                        onAccept={() => run(r.id, () => decide({ data: { orderId: r.id, decision: "accept" } }), "Order accepted")}
                        onReject={(reason) => run(r.id, () => decide({ data: { orderId: r.id, decision: "reject", reason } }), "Order declined")}
                        onCollect={() => run(r.id, () => collect({ data: { orderId: r.id } }), "Sample marked as collected")}
                        onUpload={uploadResult}
                      />
                    )}
                    {r.status === "completed" && (
                      <LabReviewUpdate
                        order={r}
                        busy={busy === r.id}
                        onUpdate={(data) => update({ data: data }).then(() => load())}
                      />
                    )}
                  </>
                )}

                <div className="mt-3 text-xs text-muted-foreground">
                  Ordered {new Date(r.created_at).toLocaleString()}
                  {r.accepted_at && ` · accepted ${new Date(r.accepted_at).toLocaleString()}`}
                  {r.sample_collected_at && ` · sample ${new Date(r.sample_collected_at).toLocaleString()}`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LabActions({
  order, busy, onAccept, onReject, onCollect, onUpload,
}: {
  order: Order;
  busy: boolean;
  onAccept: () => void;
  onReject: (reason: string) => void;
  onCollect: () => void;
  onUpload: (order: Order, file: File, notes: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="mt-4 space-y-3 border-t border-border/60 pt-4">
      {order.status === "ordered" && (
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm" disabled={busy} onClick={onAccept}>Accept order</Button>
          <Input
            className="max-w-xs"
            placeholder="Reason for declining"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <Button size="sm" variant="destructive" disabled={busy || !reason} onClick={() => onReject(reason)}>
            Decline
          </Button>
        </div>
      )}

      {order.status === "accepted" && (
        <Button size="sm" variant="secondary" disabled={busy} onClick={onCollect}>Mark sample collected</Button>
      )}

      {(order.status === "accepted" || order.status === "sample_collected") && (
        <div className="space-y-2">
          <Label htmlFor={`result-${order.id}`}>Upload report (PDF or image, max 15MB)</Label>
          <Input
            id={`result-${order.id}`}
            type="file"
            accept="application/pdf,image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <Textarea
            rows={5}
            placeholder="Summary for the clinician (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <ResultEntry
            tests={order.tests}
            onGenerate={(report) => setNotes((prev) => (prev ? `${prev}\n\n${report}` : report))}
          />
          <Button size="sm" disabled={busy || !file} onClick={() => file && onUpload(order, file, notes)}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Publish result
          </Button>
        </div>
      )}
    </div>
  );
}

function NewOrderPanel({ userId, onCreated }: { userId: string | null; onCreated: () => void }) {
  const [bookings, setBookings] = useState<Array<{ id: string; label: string; patient_user_id: string | null }>>([]);
  const [bookingId, setBookingId] = useState("");
  const [tests, setTests] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    (async () => {
      const { data: prov } = await supabase.from("providers").select("id").eq("user_id", userId).maybeSingle();
      if (!prov) return;
      const { data } = await supabase
        .from("bookings")
        .select("id, scheduled_at, patients!inner(full_name, user_id)")
        .eq("provider_id", prov.id)
        .order("scheduled_at", { ascending: false })
        .limit(40);
      setBookings(
        (data ?? []).map((b: any) => ({
          id: b.id,
          patient_user_id: b.patients?.user_id ?? null,
          label: `${b.patients?.full_name ?? "Patient"} · ${b.scheduled_at ? new Date(b.scheduled_at).toLocaleDateString() : "unscheduled"}`,
        })),
      );
    })();
  }, [userId]);

  async function create() {
    const list = tests.split(",").map((t) => t.trim()).filter(Boolean);
    if (!bookingId || list.length === 0 || !userId) {
      toast.error("Pick a consultation and list at least one test.");
      return;
    }
    setSaving(true);
    const booking = bookings.find((b) => b.id === bookingId);
    const { error } = await supabase.from("lab_orders").insert({
      booking_id: bookingId,
      patient_user_id: booking?.patient_user_id ?? null,
      provider_user_id: userId,
      tests: list,
      clinical_notes: notes || null,
      status: "ordered",
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Lab order sent to the diagnostics network");
    setTests(""); setNotes(""); setBookingId("");
    onCreated();
  }

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-3">
      <h2 className="font-semibold text-primary">Order diagnostic tests</h2>
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <Label>Consultation</Label>
          <Select value={bookingId} onValueChange={setBookingId}>
            <SelectTrigger><SelectValue placeholder="Choose a consultation" /></SelectTrigger>
            <SelectContent>
              {bookings.map((b) => <SelectItem key={b.id} value={b.id}>{b.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="tests">Tests</Label>
          <div className="flex gap-2">
            <Input id="tests" placeholder="FBC, Malaria RDT" value={tests} onChange={(e) => setTests(e.target.value)} />
            <TestPicker
              selected={tests.split(",").map((t) => t.trim()).filter(Boolean)}
              onChange={(list) => setTests(list.join(", "))}
            />
          </div>
        </div>
      </div>
      <div>
        <Label htmlFor="lab-notes">Clinical notes for the lab</Label>
        <Textarea id="lab-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <Button onClick={create} disabled={saving}>{saving ? "Sending…" : "Send lab order"}</Button>
    </div>
  );
}

function LabReviewUpdate({
  order,
  busy,
  onUpdate,
}: {
  order: Order;
  busy: boolean;
  onUpdate: (data: { orderId: string; resultNotes?: string; doctorReviewNote?: string }) => Promise<void>;
}) {
  const [resultNotes, setResultNotes] = useState(order.result_notes ?? "");
  const [doctorReviewNote, setDoctorReviewNote] = useState(order.doctor_review_note ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await onUpdate({
        orderId: order.id,
        resultNotes: resultNotes,
        doctorReviewNote: doctorReviewNote,
      });
      toast.success("Result updated and re-published to the patient");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 space-y-2 border-t border-border/60 pt-4">
      <h4 className="font-medium text-sm flex items-center gap-2">
        <CheckCircle2 className="h-3 w-3 text-purple-600" /> Review & Update
      </h4>
      <div className="space-y-2">
        <label className="block text-sm font-medium mb-1">Result Notes</label>
        <textarea
          value={resultNotes}
          onChange={(e) => setResultNotes(e.target.value)}
          disabled={busy || saving}
          rows={3}
          placeholder="Edit result notes..."
          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20"
        />
        <label className="block text-sm font-medium mb-1">Doctor Review Comment</label>
        <textarea
          value={doctorReviewNote}
          onChange={(e) => setDoctorReviewNote(e.target.value)}
          disabled={busy || saving}
          rows={2}
          placeholder="Add your review/comments..."
          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20"
        />
        {(busy || saving) && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        {(!busy && !saving) && (
          <Button size="sm" variant="secondary" onClick={save}>
            Update Result
          </Button>
        )}
      </div>
    </div>
  );
}
