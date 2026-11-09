// NHIS / HMO copay: 10% per drug, per quantity. Private = 100% (full price).
export function isNhisPayer(payerType?: string | null, hmoName?: string | null) {
  const t = String(payerType || "").toLowerCase();
  if (t === "nhis" || t === "hmo" || t === "nhia") return true;
  const h = String(hmoName || "").toLowerCase();
  if (h.includes("nhis") || h.includes("nhia")) return true;
  return false;
}
export function copayPercentFor(payerType?: string | null, hmoName?: string | null) {
  return isNhisPayer(payerType, hmoName) ? 10 : 0;
}
// Returns what the PATIENT pays in kobo. NHIS = 10% of (unit * qty). Private = 100%.
export function patientDueKobo(unitPriceKobo: number, qty: number, payerType?: string | null, hmoName?: string | null) {
  const total = Math.round((Number(unitPriceKobo) || 0) * (Number(qty) || 1));
  if (isNhisPayer(payerType, hmoName)) return Math.round(total * 0.10);
  return total;
}
