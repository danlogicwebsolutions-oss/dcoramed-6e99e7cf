export type PharmacyState = { status: string; release_status: string; pharmacy_vetted_at?: string | null; payer_type?: string | null; hmo_name?: string | null };
export function isNhisOrHmo(rx: Pick<PharmacyState,"payer_type"|"hmo_name">) {
  const v = String(rx.payer_type || rx.hmo_name || "").toLowerCase();
  return v.includes("nhis") || v.includes("hmo") || v === "insurance" || v === "corporate";
}
// ONLY NHIS/HMO goes to NHIS desk. Private NEVER needs vetting.
export function needsPharmacyVetting(rx: PharmacyState) {
  const hasPayerInfo = Boolean(rx.payer_type || rx.hmo_name);
  if (hasPayerInfo && !isNhisOrHmo(rx)) return false;
  // No payer info on this object -> fall back to status logic so NHIS is not skipped
  return rx.status === "pending_vetting" || (["pending", "pharmacy_pending"].includes(rx.status) && !rx.pharmacy_vetted_at && ["awaiting_bill", "awaiting_vetting"].includes(rx.release_status));
}
export function pharmacyTab(rx: PharmacyState) {
  if (rx.status === "dispensed" || rx.status === "paid") return "paid";
  return needsPharmacyVetting(rx) ? "new" : "pending";
}
// NO doctor review gate. Dispense if: stage=pharmacy AND paid/partial/released AND (private OR NHIS-approved)
export function canDispensePrescription(rx: PharmacyState, stage: string) {
  if (stage !== "pharmacy") return false;
  if (["pending_vetting", "pending_nhis_approval", "rejected_nhis", "dispensed"].includes(rx.status)) return false;
  if (needsPharmacyVetting(rx)) return false;
  return ["paid", "partial", "released"].includes(rx.release_status);
}
