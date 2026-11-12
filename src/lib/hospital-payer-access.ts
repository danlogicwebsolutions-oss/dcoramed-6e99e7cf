/** Insurance workstations never include private or unclassified care. */
export function isInsuranceDesk(role: string | null) {
  return role === "nhis_front_desk" || role === "nhis_billing_officer" || role === "nhis_officer" || role === "hmo_officer";
}

export function canSeeHospitalPayer(role: string | null, payer: string | null | undefined) {
  return !isInsuranceDesk(role) || payer === "nhis" || payer === "hmo";
}