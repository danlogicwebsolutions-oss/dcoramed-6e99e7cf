//#region node_modules/.nitro/vite/services/ssr/assets/hospital-payer-access-uXe0JnuA.js
/** Insurance workstations never include private or unclassified care. */
function isInsuranceDesk(role) {
	return role === "nhis_front_desk" || role === "nhis_billing_officer" || role === "nhis_officer" || role === "hmo_officer";
}
function canSeeHospitalPayer(role, payer) {
	return !isInsuranceDesk(role) || payer === "nhis" || payer === "hmo";
}
//#endregion
export { isInsuranceDesk as n, canSeeHospitalPayer as t };
