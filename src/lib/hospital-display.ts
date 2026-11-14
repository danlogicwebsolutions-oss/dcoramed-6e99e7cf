export type HmoDirectoryEntry = { name: string; is_active: boolean | null };

/** The provider directory is global; hospital configuration never replaces it. */
export function mergeHmoDirectory(global: HmoDirectoryEntry[], local: HmoDirectoryEntry[]) {
  const names = new Map<string, string>();
  for (const provider of [...global, ...local]) {
    if (provider.is_active) names.set(provider.name.trim().toLowerCase(), provider.name.trim());
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b));
}

export type PrescriptionPayment = { status: string; release_status: string; amount_due_kobo: number; amount_paid_kobo: number };
export function isPaidPrescription(rx: PrescriptionPayment) {
  if (rx.status === "dispensed") return true;
  // FIX: HMO / NHIS with ₦0 copay — due is 0, so released/vetted = paid, don't require amount_paid > 0
  if (["paid", "released", "vetted"].includes(rx.release_status)) {
    if ((rx.amount_due_kobo || 0) <= 0) return true;
    return (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0);
  }
  // FIX: Partial counts as paid only if fully paid — Pharmacy syncs amount_paid from invoice in load()
  if (rx.release_status === "partial" && (rx.amount_paid_kobo || 0) > 0 && (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0)) return true;
  // FIX: awaiting_payment with paid >= due (invoice just paid, sync hasn't flipped release yet) also counts
  if (rx.release_status === "awaiting_payment" && (rx.amount_due_kobo || 0) > 0 && (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0)) return true;
  return false;
}

export function validateHmoCopay(value: number) {
  return [0, 10, 20].includes(value);
}
