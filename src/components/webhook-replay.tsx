import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { replayPaystackWebhook } from "@/lib/payment-replay.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RefreshCcw } from "lucide-react";
import { toast } from "sonner";

type Result = Awaited<ReturnType<typeof replayPaystackWebhook>>;

/**
 * Admin-only control that re-pulls a Paystack transaction and re-applies the
 * exact state transitions the webhook would have made. Useful when a callback
 * was missed and a booking is stuck in "pending payment".
 */
export function WebhookReplay() {
  const replay = useServerFn(replayPaystackWebhook);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim());

  async function run() {
    const v = value.trim();
    if (!v) return toast.error("Enter a booking ID or Paystack reference.");
    setBusy(true);
    setResult(null);
    try {
      const r = await replay({ data: isUuid ? { bookingId: v } : { reference: v } });
      setResult(r);
      if (r.changed) toast.success("Payment state re-synced from Paystack.");
      else toast.info(r.detail);
    } catch (e: any) {
      toast.error(e?.message ?? "Replay failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-4">
      <div>
        <h2 className="font-semibold text-primary flex items-center gap-2">
          <RefreshCcw className="h-4 w-4" /> Replay Paystack webhook
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Re-pulls the transaction directly from Paystack and re-applies the payment and appointment
          state. Settled payments are never downgraded, and every replay is written to the audit log.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[260px]">
          <Label htmlFor="replay-ref">Booking ID or payment reference</Label>
          <Input
            id="replay-ref"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. DCM-1785949252512-UGDHP8"
          />
        </div>
        <Button onClick={run} disabled={busy || !value.trim()}>
          {busy ? "Verifying…" : "Replay webhook"}
        </Button>
      </div>

      {result && (
        <div className="rounded-2xl border border-border/60 bg-background/40 p-4 text-xs space-y-2">
          <div className="flex flex-wrap gap-2 items-center">
            <Badge variant={result.changed ? "default" : "outline"}>
              {result.changed ? "State updated" : "No change"}
            </Badge>
            <Badge variant="outline">Paystack: {result.paystackStatus}</Badge>
            <span className="font-mono text-[10px] text-muted-foreground">{result.reference}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1">
            <div>Payment: {result.previousPaymentStatus ?? "—"} → <strong>{result.newPaymentStatus}</strong></div>
            <div>Appointment: {result.previousStatus ?? "—"} → <strong>{result.newStatus}</strong></div>
            <div>Captured: {result.amountKobo != null ? `₦${(result.amountKobo / 100).toLocaleString()}` : "—"}</div>
            <div>Expected: {result.expectedKobo != null ? `₦${(result.expectedKobo / 100).toLocaleString()}` : "—"}</div>
          </div>
          <p className="text-muted-foreground">{result.detail}</p>
        </div>
      )}
    </div>
  );
}
