/**
 * Shared (browser-safe) licence expiry rules.
 *
 * A practising licence is the one credential that silently goes stale after
 * approval, so we grade it into tiers and surface the same wording in the
 * provider portal, the admin review queue and the reminder emails.
 */
export type ExpiryTier = "unknown" | "ok" | "expiring_60" | "expiring_30" | "expiring_7" | "expired";

export type ExpiryStatus = {
  tier: ExpiryTier;
  /** Whole days until expiry; negative once lapsed. Null when no date recorded. */
  daysLeft: number | null;
  date: string | null;
  label: string;
  message: string;
  /** True when the provider must re-upload before approval lapses. */
  actionRequired: boolean;
};

export const EXPIRY_WARNING_DAYS = 60;

export function daysUntil(date: string | null | undefined, now: Date = new Date()): number | null {
  if (!date) return null;
  const target = new Date(`${date.slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(target)) return null;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((target - today) / 86_400_000);
}

export function expiryStatus(date: string | null | undefined, now: Date = new Date()): ExpiryStatus {
  const daysLeft = daysUntil(date, now);
  const d = date ? date.slice(0, 10) : null;

  if (daysLeft === null) {
    return {
      tier: "unknown", daysLeft: null, date: null,
      label: "Expiry not recorded",
      message: "No licence expiry date on file. Record it so we can warn you before your approval lapses.",
      actionRequired: true,
    };
  }
  if (daysLeft < 0) {
    return {
      tier: "expired", daysLeft, date: d,
      label: `Expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} ago`,
      message: "Your practising licence has expired. Upload a renewed licence now — verification lapses until it is replaced.",
      actionRequired: true,
    };
  }
  if (daysLeft <= 7) {
    return {
      tier: "expiring_7", daysLeft, date: d,
      label: `Expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`,
      message: "Your licence expires this week. Re-upload a renewed licence immediately to avoid losing your verified status.",
      actionRequired: true,
    };
  }
  if (daysLeft <= 30) {
    return {
      tier: "expiring_30", daysLeft, date: d,
      label: `Expires in ${daysLeft} days`,
      message: "Your licence expires within a month. Renew with the MDCN/SMOH and upload the new document here.",
      actionRequired: true,
    };
  }
  if (daysLeft <= EXPIRY_WARNING_DAYS) {
    return {
      tier: "expiring_60", daysLeft, date: d,
      label: `Expires in ${daysLeft} days`,
      message: "Your licence expires soon. Start the renewal now so your credential file never falls out of date.",
      actionRequired: false,
    };
  }
  return {
    tier: "ok", daysLeft, date: d,
    label: `Valid — ${daysLeft} days left`,
    message: "Your practising licence is current.",
    actionRequired: false,
  };
}

/** Tone classes used by the portal and admin badges. */
export function expiryTone(tier: ExpiryTier): string {
  switch (tier) {
    case "expired": return "border-destructive/40 bg-destructive/10 text-destructive";
    case "expiring_7":
    case "expiring_30": return "border-amber-500/40 bg-amber-500/10 text-amber-600";
    case "expiring_60": return "border-amber-500/30 bg-amber-500/5 text-amber-600";
    case "unknown": return "border-primary/30 bg-primary/5 text-primary";
    default: return "border-accent/40 bg-accent/10 text-accent";
  }
}
