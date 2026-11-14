export type PharmacyState = { status: string; release_status: string; pharmacy_vetted_at?: string | null; payer_type?: string | null; hmo_name?: string | null };
export function isNhisOrHmo(rx: Pick<PharmacyState,"payer_type"|"hmo_name">) {
  const v = String(rx.payer_type || rx.hmo_name || "").toLowerCase();
  return v.includes("nhis") || v.includes("hmo") || v === "insurance" || v === "corporate";
}
// Pharmacy vet & check (availability + cost) is for BOTH private + NHIS.
// Difference is AFTER vetting: private -> Cashier, NHIS -> NHIS Desk -> Cashier
export function needsPharmacyVetting(rx: PharmacyState) {
  // FIX: If it was ever vetted, it NEVER needs vetting again — even if release_status is stale
  if (rx.pharmacy_vetted_at) return false;
  if (["dispensed", "requires_doctor_review", "rejected_nhis"].includes(rx.status)) return false;
  if (["released", "awaiting_payment", "paid", "partial", "vetted"].includes(rx.release_status)) return false;
  return rx.status === "pending_vetting" || (["pending", "pharmacy_pending"].includes(rx.status) && !rx.pharmacy_vetted_at && ["awaiting_bill", "awaiting_vetting"].includes(rx.release_status));
}
export function pharmacyTab(rx: PharmacyState) {
  if (rx.status === "dispensed" || rx.status === "paid") return "paid";
  return needsPharmacyVetting(rx) ? "new" : "pending";
}
export function canDispensePrescription(rx: PharmacyState, stage: string) {
  // FIX: Do NOT block on stage === "pharmacy" — Cashier moves encounter to "triage" after payment.
  // If we require pharmacy stage, Dispense can never show. Payment is the gate, not the stage.
  void stage;
  if (["pending_vetting", "pending_nhis_approval", "rejected_nhis", "dispensed", "requires_doctor_review"].includes(rx.status)) return false;
  if (needsPharmacyVetting(rx)) return false;
  // FIX: Allow awaiting_payment / vetted too — Pharmacy syncs paid status from invoice in load()
  // A drug that is vetted + invoice paid will be in released/paid, but we also allow awaiting_payment
  // here so a vetted drug that was just paid doesn't get stuck if invoice sync hasn't run yet.
  return ["paid", "partial", "released", "awaiting_payment", "vetted"].includes(rx.release_status);
}
