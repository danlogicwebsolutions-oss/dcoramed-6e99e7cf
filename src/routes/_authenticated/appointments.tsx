import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, Stethoscope, User } from "lucide-react";
import { BookingActions } from "@/components/booking-actions";
import { RatingDialog } from "@/components/rating-dialog";
import { QueueStatusCard, CallPatientButton } from "@/components/queue-status-card";

export const Route = createFileRoute("/_authenticated/appointments")({
  head: () => ({ meta: [{ title: "Appointments — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: Appointments,
});

type Row = {
  id: string;
  scheduled_at: string | null;
  duration_minutes: number;
  status: string;
  reason: string | null;
  payment_status: string;
  patient: { full_name: string | null; email: string | null } | null;
  provider: { full_name: string | null; provider_type: string | null; user_id: string | null } | null;
};

function Appointments() {
  const { user, primaryRole } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("bookings")
      .select("id, scheduled_at, duration_minutes, status, reason, payment_status, provider_id, queue_number, consultation_mode, patient:patient_id(full_name,email), provider:provider_id(full_name,provider_type,user_id)")
      .order("scheduled_at", { ascending: true, nullsFirst: false });
    setRows((data as unknown as Row[]) ?? []);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { load(); }, [load]);

  const asProvider = primaryRole === "doctor" || primaryRole === "nurse" || primaryRole === "hospital_admin";
  const isPast = (r: Row) => ["completed", "cancelled"].includes(String(r.status ?? "").toLowerCase());
  const upcoming = rows.filter((r) => !isPast(r));
  const past = rows.filter(isPast);

  return (
    <div className="premium-backdrop min-h-screen">
      <div className="mx-auto max-w-5xl p-6 space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
          <CalendarDays className="h-6 w-6" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Schedule</div>
          <h1 className="text-2xl md:text-3xl font-bold gradient-text">Appointments</h1>
        </div>
      </div>
      {loading ? (
        <div className="glass-panel rounded-2xl p-6 text-muted-foreground text-sm">Loading…</div>
      ) : rows.length === 0 ? (
        <Card className="glass-panel border-0"><CardContent className="p-8 text-center text-muted-foreground">
          No appointments yet.{" "}
          {!asProvider && <Link to="/booking" search={{ provider: undefined }} className="text-accent underline">Book a consult</Link>}
        </CardContent></Card>
      ) : (
        <div className="space-y-6">
        {[{ title: "Upcoming", list: upcoming }, { title: "Past consultations", list: past }].map((group) => group.list.length === 0 ? null : (
        <div key={group.title} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">{group.title}</h2>
          {group.list.map((r) => (
            <Card key={r.id} className="glass-panel border-0">
              <CardHeader className="pb-2 flex flex-row items-start justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    {asProvider ? <User className="h-4 w-4" /> : <Stethoscope className="h-4 w-4" />}
                    {asProvider ? (r.patient?.full_name ?? r.patient?.email ?? "Patient") : (r.provider?.full_name ?? "Provider")}
                  </CardTitle>
                  <div className="text-xs text-muted-foreground mt-1">
                    {r.scheduled_at ? new Date(r.scheduled_at).toLocaleString() : "Unscheduled"} · {r.duration_minutes} min
                  </div>
                  {r.reason && <div className="text-xs mt-1">Reason: {r.reason}</div>}
                </div>
                <div className="flex gap-1.5 flex-wrap justify-end">
                  <Badge variant={r.status === "completed" ? "secondary" : "default"}>{r.status}</Badge>
                  <Badge variant={r.payment_status === "successful" ? "secondary" : "outline"}>{r.payment_status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0 flex flex-wrap gap-2 justify-end">
                <BookingActions bookingId={r.id} scheduledAt={r.scheduled_at} status={r.status} providerId={(r as any).provider_id} onDone={load} />
                {!asProvider && r.status === "completed" && (
                  <RatingDialog bookingId={r.id} providerUserId={r.provider?.user_id ?? null} patientUserId={user?.id ?? null} />
                )}
                {asProvider ? <CallPatientButton bookingId={r.id} /> : null}
                {!asProvider && group.title === "Upcoming" && (r as any).queue_number ? (
                  <QueueStatusCard bookingId={r.id} mode={(r as any).consultation_mode ?? null} />
                ) : (
                  <Button size="sm" variant="outline" asChild>
                    <Link to="/consult/$bookingId" params={{ bookingId: r.id }} search={{ reference: undefined, trxref: undefined }}>Open consult room</Link>
                  </Button>
                )}
                {!["successful", "paid"].includes(String(r.payment_status ?? "").toLowerCase()) && (
                  <Button size="sm" variant="outline" asChild>
                    <Link to="/payment-success" search={{ booking: r.id, reference: undefined }}>Payment status</Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        ))}
        </div>
      )}
      </div>
    </div>
  );
}