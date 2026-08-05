import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Circle, Gauge } from "lucide-react";
import type { AppRole } from "@/hooks/use-auth";

type Step = { label: string; done: boolean; to?: string };

/**
 * Item 19 + 20 — smart onboarding progress tracker (providers) and health
 * profile completeness score (patients), driven off live records.
 */
export function ProfileCompleteness({ userId, role }: { userId: string; role: AppRole | null }) {
  const [steps, setSteps] = useState<Step[] | null>(null);
  const isProvider = role === "doctor" || role === "nurse" || role === "hospital_admin" || role === "pharmacy_admin" || role === "lab_admin";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: profile } = await supabase.from("profiles").select("full_name, phone, avatar_url").eq("id", userId).maybeSingle();
      if (isProvider) {
        const { data: p } = await supabase
          .from("providers")
          .select("id, full_name, license_document_url, nuban_account_number, paystack_subaccount_code, verification_status, license_expiry_date")
          .eq("user_id", userId)
          .maybeSingle();
        // Availability rows key off the provider record id, not the auth user id.
        let slots = 0;
        if (p?.id) {
          const { count } = await supabase
            .from("provider_availability").select("id", { head: true, count: "exact" }).eq("provider_id", p.id).eq("active", true);
          slots = count ?? 0;
        }
        if (cancelled) return;
        setSteps([
          { label: "Personal profile completed", done: Boolean(profile?.full_name && profile?.phone), to: "/profile" },
          { label: "Professional details submitted", done: Boolean(p?.full_name), to: "/provider-onboarding" },
          { label: "Licence document uploaded", done: Boolean(p?.license_document_url), to: "/credentials" },
          { label: "Licence expiry date recorded", done: Boolean(p?.license_expiry_date), to: "/credentials" },
          { label: "Payout account verified", done: Boolean(p?.paystack_subaccount_code), to: "/provider-onboarding" },
          { label: "Admin verification approved", done: ["active", "approved", "verified"].includes(p?.verification_status ?? "") },
          { label: "Weekly availability published", done: slots > 0, to: "/availability" },
        ]);
      } else {
        const [{ count: records }, { count: bookings }] = await Promise.all([
          supabase.from("ehr_records").select("id", { head: true, count: "exact" }),
          supabase.from("bookings").select("id", { head: true, count: "exact" }),
        ]);
        if (cancelled) return;
        setSteps([
          { label: "Name on file", done: Boolean(profile?.full_name), to: "/profile" },
          { label: "Phone number added", done: Boolean(profile?.phone), to: "/profile" },
          { label: "Profile photo added", done: Boolean(profile?.avatar_url), to: "/profile" },
          { label: "Medical history started", done: (records ?? 0) > 0, to: "/records" },
          { label: "First consultation booked", done: (bookings ?? 0) > 0, to: "/book-consult" },
        ]);
      }
    })();
    return () => { cancelled = true; };
  }, [userId, isProvider]);

  if (!steps) return null;
  const done = steps.filter((s) => s.done).length;
  const pct = Math.round((done / steps.length) * 100);
  if (pct === 100) return null;
  const next = steps.find((s) => !s.done);

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-accent/15 text-accent grid place-items-center"><Gauge className="h-5 w-5" /></div>
          <div>
            <h2 className="font-semibold text-primary">{isProvider ? "Onboarding progress" : "Health profile completeness"}</h2>
            <p className="text-xs text-muted-foreground">{done} of {steps.length} completed</p>
          </div>
        </div>
        <div className="text-2xl font-bold text-primary">{pct}%</div>
      </div>
      <Progress value={pct} />
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {steps.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-sm">
            {s.done ? <CheckCircle2 className="h-4 w-4 text-accent shrink-0" /> : <Circle className="h-4 w-4 text-muted-foreground shrink-0" />}
            <span className={s.done ? "text-muted-foreground line-through" : ""}>{s.label}</span>
          </li>
        ))}
      </ul>
      {next?.to && (
        <Button asChild size="sm"><Link to={next.to}>Continue: {next.label}</Link></Button>
      )}
    </div>
  );
}