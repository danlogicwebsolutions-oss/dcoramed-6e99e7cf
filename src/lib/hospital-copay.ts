// NHIS / HMO copay: 10% per drug ONLY. Non-drug = needs approval. Private = 100%.
export function isNhisPayer(payerType?: string | null, hmoName?: string | null) {
  const t = String(payerType || "").toLowerCase();
  if (t === "nhis" || t === "hmo" || t === "nhia") return true;
  const h = String(hmoName || "").toLowerCase();
  if (h.includes("nhis") || h.includes("nhia")) return true;
  return false;
}
export function isDrugCategory(category?: string | null) {
  const c = String(category || "").toLowerCase().trim();
  return ["drug","drugs","medication","medications","pharmacy","medicine","medicines"].includes(c);
}
export function needsHmoApproval(payerType?: string | null, hmoName?: string | null, category?: string | null) {
  if (!isNhisPayer(payerType, hmoName)) return false;
  return !isDrugCategory(category);
}
export function copayPercentFor(payerType?: string | null, hmoName?: string | null, category?: string | null) {
  if (!isNhisPayer(payerType, hmoName)) return 0;
  return isDrugCategory(category) ? 10 : 0;
}
export function patientDueKobo(unitPriceKobo: number, qty: number, payerType?: string | null, hmoName?: string | null, category?: string | null) {
  const total = Math.round((Number(unitPriceKobo) || 0) * (Number(qty) || 1));
  if (isNhisPayer(payerType, hmoName) && isDrugCategory(category)) return Math.round(total * 0.10);
  return total;
}
