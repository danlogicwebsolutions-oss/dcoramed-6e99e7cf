import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { cancelBooking, rescheduleBooking } from "@/lib/booking-lifecycle.functions";
import { checkProviderSlot } from "@/lib/booking-ops.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { CalendarClock, History, XCircle } from "lucide-react";

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

function whenLabel(iso: string | null | undefined) {
  return iso ? new Date(iso).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) : "unscheduled";
}

type RescheduleEvent = {
  id: string;
  created_at: string;
  actor_role: string | null;
  note: string | null;
  metadata: { from?: string | null; to?: string | null } | null;
};

/** Immutable audit trail of every slot change on this booking. */
function RescheduleHistory({ bookingId, refreshKey }: { bookingId: string; refreshKey: number }) {
  const [events, setEvents] = useState<RescheduleEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data } = await supabase
        .from("booking_events")
        .select("id, created_at, actor_role, note, metadata")
        .eq("booking_id", bookingId)
        .eq("action", "rescheduled")
        .order("created_at", { ascending: false })
        .limit(10);
      if (!cancelled) setEvents((data ?? []) as RescheduleEvent[]);
    })();
    return () => { cancelled = true; };
  }, [bookingId, refreshKey]);

  if (events.length === 0) return null;

  return (
    <div className="rounded-xl border border-border/60 bg-muted/30 p-3 space-y-2">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <History className="h-3.5 w-3.5" /> Change history
      </p>
      <ul className="space-y-1.5">
        {events.map((e) => (
          <li key={e.id} className="text-xs text-muted-foreground">
            <span className="text-foreground">{whenLabel(e.metadata?.from)}</span> → {" "}
            <span className="text-foreground font-medium">{whenLabel(e.metadata?.to)}</span>
            {e.actor_role ? ` · by ${e.actor_role}` : ""}
            {e.note ? ` · ${e.note}` : ""}
            <span className="block text-[11px] opacity-70">{whenLabel(e.created_at)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BookingActions({
  bookingId, scheduledAt, status, providerId, onDone,
}: { bookingId: string; scheduledAt: string | null; status: string; providerId?: string; onDone: () => void }) {
  const cancelFn = useServerFn(cancelBooking);
  const rescheduleFn = useServerFn(rescheduleBooking);
  const checkFn = useServerFn(checkProviderSlot);
  const [when, setWhen] = useState(toLocalInput(scheduledAt));
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [openR, setOpenR] = useState(false);
  const [openC, setOpenC] = useState(false);
  const [slotNote, setSlotNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [historyKey, setHistoryKey] = useState(0);

  const closed = status === "cancelled" || status === "completed";
  if (closed) return null;

  async function verifySlot(value: string) {
    setWhen(value);
    setSlotNote(null);
    if (!providerId || !value) return;
    try {
      const res = await checkFn({ data: { providerId, scheduledAt: new Date(value).toISOString(), ignoreBookingId: bookingId } });
      setSlotNote(res.ok ? { ok: true, text: "Slot is available." } : { ok: false, text: res.reason ?? "Not available." });
    } catch { /* preflight is advisory; the server re-checks on submit */ }
  }

  async function doReschedule() {
    setBusy(true);
    try {
      await rescheduleFn({ data: { bookingId, scheduledAt: new Date(when).toISOString(), reason: reason || undefined } });
      toast.success("Consultation rescheduled — patient and doctor have both been notified.");
      setHistoryKey((k) => k + 1);
      setOpenR(false); onDone();
    } catch (e: any) { toast.error(e?.message ?? "Could not reschedule."); }
    finally { setBusy(false); }
  }

  async function doCancel() {
    setBusy(true);
    try {
      await cancelFn({ data: { bookingId, reason: reason || undefined } });
      toast.success("Consultation cancelled.");
      setOpenC(false); onDone();
    } catch (e: any) { toast.error(e?.message ?? "Could not cancel."); }
    finally { setBusy(false); }
  }

  return (
    <div className="flex gap-2">
      <Dialog open={openR} onOpenChange={setOpenR}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline"><CalendarClock className="h-4 w-4" /> Reschedule</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule consultation</DialogTitle>
            <DialogDescription>Pick a new date and time. Both you and the other party are notified and the change is written to the booking audit log.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor={`rs-${bookingId}`}>New date & time</Label>
              <Input id={`rs-${bookingId}`} type="datetime-local" value={when} onChange={(e) => void verifySlot(e.target.value)} />
              {slotNote && (
                <p className={`mt-1 text-xs ${slotNote.ok ? "text-primary" : "text-destructive"}`}>{slotNote.text}</p>
              )}
            </div>
            <div>
              <Label htmlFor={`rr-${bookingId}`}>Reason (optional)</Label>
              <Input id={`rr-${bookingId}`} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. clinic emergency" />
            </div>
            <RescheduleHistory bookingId={bookingId} refreshKey={historyKey} />
          </div>
          <DialogFooter>
            <Button onClick={doReschedule} disabled={busy || !when || slotNote?.ok === false}>{busy ? "Saving…" : "Confirm new time"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openC} onOpenChange={setOpenC}>
        <DialogTrigger asChild>
          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"><XCircle className="h-4 w-4" /> Cancel</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this consultation?</DialogTitle>
            <DialogDescription>If the consultation has already been paid for, a Paystack refund is submitted automatically and tracked in the payment audit log.</DialogDescription>
          </DialogHeader>
          <div>
            <Label htmlFor={`cr-${bookingId}`}>Reason (optional)</Label>
            <Input id={`cr-${bookingId}`} value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="destructive" onClick={doCancel} disabled={busy}>{busy ? "Cancelling…" : "Cancel consultation"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
