import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react";

type Step = { key: string; label: string; hint: string; state: "done" | "current" | "todo" | "blocked" };

/**
 * Provider-facing onboarding timeline: pending -> needs review -> verified ->
 * availability set -> active (bookable). Mirrors exactly what the booking
 * directory requires, so a provider always knows why patients can't book yet.
 */
export function ProviderStatusTimeline({ userId }: { userId: string | undefined }) {
  const [prov, setProv] = useState<any>(null);
  const [slots, setSlots] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    (async () => {
      const { data } = await supabase
        .from("providers")
        .select("id, verification_status, is_active, deactivation_reason, consultation_fee_kobo, paystack_subaccount_code")
        .eq("user_id", userId)
        .maybeSingle();
      setProv(data ?? null);
      if (data?.id) {
        const { count } = await supabase
          .from("provider_availability")
          .select("id", { count: "exact", head: true })
          .eq("provider_id", data.id)
          .eq("active", true);
        setSlots(count ?? 0);
      }
      setLoading(false);
    })();
  }, [userId]);

  if (loading || !prov) return null;

  const status = String(prov.verification_status ?? "pending").toLowerCase();
  const verified = ["active", "verified", "approved"].includes(status);
  const rejected = status === "rejected";
  const activated = prov.is_active !== false;
  const hasSlots = slots > 0;
  const bookable = verified && activated && hasSlots;

  const steps: Step[] = [
    { key: "submitted", label: "Application submitted", hint: "Your practitioner details and documents are on file.", state: "done" },
    {
      key: "review",
      label: "Needs admin review",
      hint: rejected ? "A verification officer asked for changes — re-upload and resubmit." : "A D-Coramed officer is vetting your credentials.",
      state: rejected ? "blocked" : verified ? "done" : "current",
    },
    { key: "verified", label: "Verified", hint: "Credentials confirmed against the official registers.", state: verified ? "done" : "todo" },
    {
      key: "active",
      label: "Account activated",
      hint: activated ? "Your profile is switched on by the platform." : prov.deactivation_reason || "An administrator has deactivated your profile.",
      state: !verified ? "todo" : activated ? "done" : "blocked",
    },
    {
      key: "availability",
      label: "Availability & fee set",
      hint: hasSlots ? `${slots} weekly slot block${slots === 1 ? "" : "s"} published.` : "Publish weekly consulting hours and your session price on the Availability page.",
      state: hasSlots ? "done" : verified ? "current" : "todo",
    },
  ];

  return (
    <Card className="glass-panel border-0">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base">Onboarding status</CardTitle>
        <Badge variant={bookable ? "default" : "outline"}>
          {bookable ? "Live — patients can book" : "Not bookable yet"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {steps.map((s) => (
          <div key={s.key} className="flex items-start gap-3">
            {s.state === "done" ? <CheckCircle2 className="h-4 w-4 text-accent mt-0.5" />
              : s.state === "current" ? <Clock className="h-4 w-4 text-primary mt-0.5" />
              : s.state === "blocked" ? <XCircle className="h-4 w-4 text-destructive mt-0.5" />
              : <Circle className="h-4 w-4 text-muted-foreground mt-0.5" />}
            <div>
              <div className={`text-sm font-medium ${s.state === "todo" ? "text-muted-foreground" : ""}`}>{s.label}</div>
              <div className="text-xs text-muted-foreground">{s.hint}</div>
            </div>
          </div>
        ))}
        {!bookable && (
          <div className="text-xs text-muted-foreground border-t border-border pt-3">
            Patients cannot book you until every step above is complete.
          </div>
        )}
      </CardContent>
    </Card>
  );
}