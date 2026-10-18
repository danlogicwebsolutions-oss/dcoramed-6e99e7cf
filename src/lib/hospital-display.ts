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
  return rx.status === "dispensed" || (["paid", "released"].includes(rx.release_status) && rx.amount_paid_kobo >= rx.amount_due_kobo);
}

export function validateHmoCopay(value: number) {
  return [0, 10, 20].includes(value);
}