import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { cancelBooking, rescheduleBooking } from "@/lib/booking-lifecycle.functions";
import { checkProviderSlot } from "@/lib/booking-ops.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { CalendarClock, XCircle } from "lucide-react";

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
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
      toast.success("Consultation rescheduled — both parties have been notified.");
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
