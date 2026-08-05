import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Star } from "lucide-react";
import { toast } from "sonner";

export function RatingDialog({
  bookingId, providerUserId, patientUserId,
}: { bookingId: string; providerUserId: string | null; patientUserId: string | null }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [existing, setExisting] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase.from("provider_ratings").select("rating, comment").eq("booking_id", bookingId).maybeSingle();
      if (cancelled || !data) return;
      setExisting(data.rating);
      setRating(data.rating);
      setComment(data.comment ?? "");
    })();
    return () => { cancelled = true; };
  }, [bookingId]);

  async function submit() {
    if (!providerUserId || !patientUserId) return toast.error("This consultation cannot be rated yet.");
    if (rating < 1) return toast.error("Pick a star rating first.");
    setBusy(true);
    const { error } = await supabase
      .from("provider_ratings")
      .upsert({ booking_id: bookingId, provider_user_id: providerUserId, patient_user_id: patientUserId, rating, comment: comment || null }, { onConflict: "booking_id" });
    setBusy(false);
    if (error) return toast.error(error.message);
    setExisting(rating);
    setOpen(false);
    toast.success("Thank you — your rating has been recorded.");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1">
          <Star className={`h-4 w-4 ${existing ? "fill-current text-accent" : ""}`} />
          {existing ? `Rated ${existing}/5` : "Rate consultation"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rate your consultation</DialogTitle>
          <DialogDescription>Your feedback helps other patients choose the right provider.</DialogDescription>
        </DialogHeader>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star`}>
              <Star className={`h-7 w-7 ${n <= rating ? "fill-current text-accent" : "text-muted-foreground"}`} />
            </button>
          ))}
        </div>
        <Textarea rows={3} placeholder="Optional comment…" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
        <Button onClick={submit} disabled={busy}>Submit rating</Button>
      </DialogContent>
    </Dialog>
  );
}