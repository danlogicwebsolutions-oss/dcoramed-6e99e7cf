export type InsuranceInvoice = { id: string; encounter_id: string; total_kobo: number; nhis_covered_kobo: number; amount_paid_kobo: number; status: string; claim_batch_id: string | null };
export function insuranceTotals(invoices: InsuranceInvoice[]) {
  const valid = invoices.filter((i) => i.status !== "cancelled");
  const payable = valid.reduce((s, i) => s + i.total_kobo, 0);
  const covered = valid.reduce((s, i) => s + i.nhis_covered_kobo, 0);
  return { total: payable + covered, payable, covered, patientPaid: valid.reduce((s, i) => s + i.amount_paid_kobo, 0), claim: covered };
}
export function groupInsuranceVisits<T extends { id: string; hospital_patient_id: string; created_at: string }>(visits: T[]) {
  const groups = new Map<string, T[]>();
  for (const visit of visits) {
    const key = `${visit.hospital_patient_id}:${visit.created_at.slice(0, 10)}`;
    groups.set(key, [...(groups.get(key) ?? []), visit]);
  }
  return [...groups.values()];
}