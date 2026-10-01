import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { respondToBookingRequest } from "@/lib/booking-lifecycle.functions";
import { BookingActions } from "@/components/booking-actions";
import { toast } from "sonner";
import { CallPatientButton } from "@/components/queue-status-card";
import { Inbox, MessageSquare, Check, X, Mail, Phone } from "lucide-react";

export const Route = createFileRoute("/_authenticated/booking-inbox")({
  head: () => ({
    meta: [
      { title: "Booking Inbox — D-Coramed Provider Portal" },
      { name: "description", content: "Review, confirm or decline incoming D-Coramed consult requests and open a secure chat with the patient." },
      { property: "og:title", content: "Booking Inbox — D-Coramed Provider Portal" },
      { property: "og:description", content: "Review and respond to incoming consult requests in your provider portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BookingInbox,
});

type Row = {
  id: string;
  scheduled_at: string | null;
  duration_minutes: number;
  status: string;
  payment_status: string;
  reason: string | null;
  created_at: string;
  patient: { full_name: string | null; email: string | null; phone: string | null } | null;
};

const FILTERS = [
  { key: "incoming", label: "Incoming" },
  { key: "confirmed", label: "Confirmed" },
  { key: "closed", label: "Closed" },
] as const;

function BookingInbox() {
  const { user } = useAuth();
  const respond = useServerFn(respondToBookingRequest);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof FILTERS)[number]["key"]>("incoming");
  const [note, setNote] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("bookings")
      .select("id, scheduled_at, duration_minutes, status, payment_status, reason, created_at, provider_id, patient:patient_id(full_name,email,phone)")
      .order("scheduled_at", { ascending: true, nullsFirst: false });
    setRows((data as unknown as Row[]) ?? []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { load(); }, [load]);

  const filtered = rows.filter((r) => {
    if (tab === "incoming") return r.status === "pending_payment" || (r.status !== "scheduled" && r.status !== "cancelled" && r.status !== "completed");
    if (tab === "confirmed") return r.status === "scheduled" || r.status === "in_progress";
    return r.status === "cancelled" || r.status === "completed";
  });

  async function decide(id: string, decision: "confirm" | "reject") {
    setBusy(id);
    try {
      await respond({ data: { bookingId: id, decision, note: note[id] || undefined } });
      toast.success(decision === "confirm" ? "Consultation confirmed — the patient has been notified." : "Request declined — the patient has been notified.");
      await load();
    } catch (e: any) {
      toast.error(e?.message ?? "Could not update this request.");
    } finally { setBusy(null); }
  }

  return (
    <PageShell
      icon={Inbox}
      eyebrow="Provider portal"
      title="Booking inbox"
      description="Review incoming consult requests, confirm or decline them, and open a secure chat with the patient. Every decision is written to the booking audit log."
    >
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList className="mb-4">
          {FILTERS.map((f) => <TabsTrigger key={f.key} value={f.key}>{f.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="glass-panel rounded-2xl p-6 text-sm text-muted-foreground">Loading your inbox…</div>
      ) : filtered.length === 0 ? (
        <Card className="glass-panel border-0"><CardContent className="p-8 text-center text-muted-foreground text-sm">
          Nothing here yet.
        </CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((r) => (
            <Card key={r.id} className="glass-panel border-0">
              <CardHeader className="pb-2 flex flex-row items-start justify-between gap-4">
                <div className="min-w-0">
                  <CardTitle className="text-base">{r.patient?.full_name ?? "Patient"}</CardTitle>
                  <div className="text-xs text-muted-foreground mt-1">
                    {r.scheduled_at ? new Date(r.scheduled_at).toLocaleString() : "Unscheduled"} · {r.duration_minutes} min
                  </div>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                    {r.patient?.email && <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" />{r.patient.email}</span>}
                    {r.patient?.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{r.patient.phone}</span>}
                  </div>
                  {r.reason && <div className="text-xs mt-2">Reason: {r.reason}</div>}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Badge variant={r.status === "scheduled" ? "default" : "outline"}>{r.status}</Badge>
                  <Badge variant={r.payment_status === "successful" ? "secondary" : "outline"}>{r.payment_status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                {tab === "incoming" && (
                  <>
                    <Input
                      value={note[r.id] ?? ""}
                      onChange={(e) => setNote((n) => ({ ...n, [r.id]: e.target.value }))}
                      placeholder="Optional note to the patient (no clinical detail)"
                      aria-label="Note to the patient"
                    />
                    <div className="flex flex-wrap gap-2 justify-end">
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"
                              disabled={busy === r.id} onClick={() => decide(r.id, "reject")}>
                        <X className="h-4 w-4" /> Decline
                      </Button>
                      <Button size="sm" disabled={busy === r.id} onClick={() => decide(r.id, "confirm")}>
                        <Check className="h-4 w-4" /> Confirm
                      </Button>
                    </div>
                  </>
                )}
                <div className="flex flex-wrap gap-2 justify-end">
                  <BookingActions bookingId={r.id} scheduledAt={r.scheduled_at} status={r.status} providerId={(r as any).provider_id} onDone={load} />
                  <CallPatientButton bookingId={r.id} />
                  <Button size="sm" variant="outline" asChild>
                    <Link to="/consult/$bookingId" params={{ bookingId: r.id }} search={{ reference: undefined, trxref: undefined }}>
                      <MessageSquare className="h-4 w-4" /> Chat with patient
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
