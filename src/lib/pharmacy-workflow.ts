export type PharmacyState = { status: string; release_status: string; pharmacy_vetted_at?: string | null };
export function needsPharmacyVetting(rx: PharmacyState) {
  return rx.status === "pending_vetting" || (["pending", "pharmacy_pending"].includes(rx.status) && !rx.pharmacy_vetted_at && ["awaiting_bill", "awaiting_vetting"].includes(rx.release_status));
}
export function pharmacyTab(rx: PharmacyState) {
  if (rx.status === "dispensed" || rx.status === "paid") return "paid";
  return needsPharmacyVetting(rx) ? "new" : "pending";
}
export function canDispensePrescription(rx: PharmacyState, stage: string) {
  return stage === "pharmacy" && !["pending_vetting", "pending_nhis_approval", "requires_doctor_review", "rejected_nhis", "dispensed"].includes(rx.status) && !needsPharmacyVetting(rx) && ["paid", "partial", "released"].includes(rx.release_status);
}