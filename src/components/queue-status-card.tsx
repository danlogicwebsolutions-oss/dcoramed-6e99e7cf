import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Megaphone, Video } from "lucide-react";

type Status = { queue_number: string | null; now_serving: string | null; ahead: number; est_wait_minutes: number; called: boolean };

function useQueueStatus(bookingId: string) {
  const [s, setS] = useState<Status | null>(null);
  const load = useCallback(async () => {
    const { data } = await supabase.rpc("booking_queue_status", { _booking_id: bookingId });
    setS(((data as Status[] | null) ?? [])[0] ?? null);
  }, [bookingId]);
  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 15000);
    const ch = supabase
      .channel(`queue-${bookingId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "bookings", filter: `id=eq.${bookingId}` }, () => void load())
      .subscribe();
    return () => { clearInterval(t); void supabase.removeChannel(ch); };
  }, [bookingId, load]);
  return { s, load };
}

/** Patient view: queue number, now serving, wait estimate; room locked until called (online visits). */
export function QueueStatusCard({ bookingId, mode }: { bookingId: string; mode: string | null }) {
  const { s } = useQueueStatus(bookingId);
  if (!s?.queue_number) return null;
  const online = (mode ?? "online") === "online";
  return (
    <div className="w-full rounded-xl border bg-gradient-to-r from-primary/10 to-accent/10 p-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div><p className="text-[11px] uppercase text-muted-foreground">Your queue number</p><p className="text-lg font-bold text-primary">{s.queue_number}</p></div>
        <div><p className="text-[11px] uppercase text-muted-foreground">Now serving</p><p className="text-lg font-bold">{s.now_serving ?? "—"}</p></div>
        <div><p className="text-[11px] uppercase text-muted-foreground">Est. wait</p><p className="text-lg font-bold">{s.called ? "Now" : `${s.est_wait_minutes} min`}</p></div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{online ? "Online virtual consultation" : "Physical in-person visit"}{!s.called && s.ahead ? ` · ${s.ahead} ahead of you` : ""}</span>
        {online ? (
          s.called ? (
            <Button size="sm" asChild>
              <Link to="/consult/$bookingId" params={{ bookingId }} search={{ reference: undefined, trxref: undefined }}><Video className="h-4 w-4" /> Enter Virtual Consultation Room</Link>
            </Button>
          ) : (
            <Button size="sm" disabled title="Opens when the doctor calls your number"><Video className="h-4 w-4" /> Enter Virtual Consultation Room</Button>
          )
        ) : s.called ? <span className="font-semibold text-primary">You've been called — please go in</span> : null}
      </div>
    </div>
  );
}

/** Doctor view: call this patient's number. */
export function CallPatientButton({ bookingId }: { bookingId: string }) {
  const { s, load } = useQueueStatus(bookingId);
  if (!s?.queue_number) return null;
  return (
    <Button
      size="sm"
      variant={s.called ? "outline" : "default"}
      disabled={s.called}
      onClick={async () => {
        const { error } = await supabase.from("bookings").update({ called_at: new Date().toISOString() }).eq("id", bookingId);
        if (error) return toast.error(error.message);
        toast.success(`Called ${s.queue_number}`);
        void load();
      }}
    >
      <Megaphone className="h-4 w-4" /> {s.called ? `${s.queue_number} called` : `Call ${s.queue_number}`}
    </Button>
  );
}
