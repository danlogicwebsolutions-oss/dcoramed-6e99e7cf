import { AlertTriangle, CalendarClock, ShieldCheck } from "lucide-react";
import { expiryStatus, expiryTone } from "@/lib/credential-expiry";

/**
 * Provider-facing licence expiry banner. Shown on the credential file so the
 * re-upload prompt sits directly above the upload fields.
 */
export function CredentialExpiryAlert({ date }: { date: string | null | undefined }) {
  const s = expiryStatus(date);
  if (s.tier === "ok") {
    return (
      <div className={`rounded-2xl border p-4 flex items-start gap-3 ${expiryTone(s.tier)}`}>
        <ShieldCheck className="h-5 w-5 mt-0.5 shrink-0" />
        <div>
          <div className="font-semibold text-sm">Licence current · {s.label}</div>
          <p className="text-xs opacity-90 mt-0.5">
            Expires {s.date}. We'll email you 60, 30 and 7 days before that date.
          </p>
        </div>
      </div>
    );
  }
  const Icon = s.tier === "unknown" ? CalendarClock : AlertTriangle;
  return (
    <div className={`rounded-2xl border p-4 flex items-start gap-3 ${expiryTone(s.tier)}`} role="alert">
      <Icon className="h-5 w-5 mt-0.5 shrink-0" />
      <div>
        <div className="font-semibold text-sm">
          {s.tier === "unknown" ? "Licence expiry not recorded" : `Licence ${s.label.toLowerCase()}`}
        </div>
        <p className="text-xs opacity-90 mt-0.5">{s.message}</p>
        {s.date && <p className="text-[11px] opacity-75 mt-1">Recorded expiry date: {s.date}</p>}
      </div>
    </div>
  );
}
