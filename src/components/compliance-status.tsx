import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, FileCheck2 } from "lucide-react";
import { toast } from "sonner";

export const POLICY_VERSION = "2026-01";

/**
 * Item 29 + 30 — medical licence expiry reminders and terms/privacy
 * acceptance tracking, surfaced on the dashboard.
 */
export function ComplianceStatus({ userId, isProvider }: { userId: string; isProvider: boolean }) {
  const [expiry, setExpiry] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [hasRead, setHasRead] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ data: p }, { data: a }] = await Promise.all([
        isProvider
          ? supabase.from("providers").select("license_expiry_date").eq("user_id", userId).maybeSingle()
          : Promise.resolve({ data: null as { license_expiry_date: string | null } | null }),
        supabase.from("policy_acceptances").select("id").eq("user_id", userId).eq("policy_version", POLICY_VERSION).maybeSingle(),
      ]);
      if (cancelled) return;
      setExpiry(p?.license_expiry_date ?? null);
      setAccepted(Boolean(a));
    })();
    return () => { cancelled = true; };
  }, [userId, isProvider]);

  async function accept() {
    if (!hasRead) {
      toast.info("Please open and read the Terms & Privacy Policy first.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("policy_acceptances").insert({
      user_id: userId, policy_kind: "terms_and_privacy", policy_version: POLICY_VERSION, source_hint: "dashboard",
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    setAccepted(true);
    toast.success("Acceptance recorded.");
  }

  const days = expiry ? Math.ceil((new Date(expiry).getTime() - Date.now()) / 86400000) : null;
  const licenceAlert = days !== null && days <= 60;
  if (!licenceAlert && accepted !== false) return null;

  return (
    <div className="space-y-3">
      {licenceAlert && (
        <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 border border-destructive/40">
          <div className="h-10 w-10 rounded-xl bg-destructive/15 text-destructive grid place-items-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-primary">
              {days !== null && days < 0 ? "Your practising licence has expired" : `Your practising licence expires in ${days} days`}
            </h2>
            <p className="text-sm text-muted-foreground">Renew with MDCN/SMOH and upload the updated document to keep accepting bookings.</p>
          </div>
          <Button asChild variant="outline"><Link to="/credentials">Update licence</Link></Button>
        </div>
      )}
      {accepted === false && (
        <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-primary">Accept the current Terms & Privacy Policy</h2>
            <p className="text-sm text-muted-foreground">
              Version {POLICY_VERSION}. Please read them on the compliance page before accepting.
            </p>
            <div className="mt-2">
              <Button asChild variant="outline" size="sm" onClick={() => setHasRead(true)}>
                <Link
                  to="/privacy-and-terms-and-compliance"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setHasRead(true)}
                >
                  Read Terms &amp; Privacy Policy
                </Link>
              </Button>
            </div>
          </div>
          <Button onClick={accept} disabled={busy || !hasRead} title={hasRead ? undefined : "Open the policy first"}>
            I accept
          </Button>
        </div>
      )}
    </div>
  );
}