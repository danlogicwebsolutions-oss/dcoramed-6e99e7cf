export function calculateNhisBilling(nhisPrice: number, privatePrice: number, covered: boolean, payer: string) {
  if (![nhisPrice, privatePrice].every((n) => Number.isFinite(n) && n >= 0)) throw new Error("Invalid service price");
  const totalKobo = Math.round((payer === "nhis" && covered ? nhisPrice : privatePrice) * 100);
  const patientKobo = payer === "nhis" && covered ? Math.round(totalKobo * 0.1) : totalKobo;
  return { totalKobo, patientKobo, coveredKobo: totalKobo - patientKobo };
}
export function validateHospitalRegistration(input: { payer: string; phone: string; nhisId: string; authorization: string; nhisDesk: boolean }) {
  if (!input.phone.trim()) return "Phone number is required";
  if (!["nhis", "hmo", "private"].includes(input.payer)) return "Choose a payer type";
  if (input.nhisDesk && !["nhis", "hmo"].includes(input.payer)) return "NHIS front desk registers NHIS/HMO patients only";
  if (input.payer === "nhis" && !input.nhisId.trim()) return "NHIS ID is required";
  if (input.payer === "nhis" && !input.authorization.trim()) return "Authorization code is required";
  return null;
}