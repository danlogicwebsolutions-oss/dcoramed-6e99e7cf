//#region node_modules/.nitro/vite/services/ssr/assets/pharmacy-workflow-CRLPc-XB.js
function needsPharmacyVetting(rx) {
	if (rx.pharmacy_vetted_at) return false;
	if ([
		"dispensed",
		"requires_doctor_review",
		"rejected_nhis"
	].includes(rx.status)) return false;
	if ([
		"released",
		"awaiting_payment",
		"paid",
		"partial",
		"vetted"
	].includes(rx.release_status)) return false;
	return rx.status === "pending_vetting" || ["pending", "pharmacy_pending"].includes(rx.status) && !rx.pharmacy_vetted_at && ["awaiting_bill", "awaiting_vetting"].includes(rx.release_status);
}
function canDispensePrescription(rx, stage) {
	if ([
		"pending_vetting",
		"pending_nhis_approval",
		"rejected_nhis",
		"dispensed",
		"requires_doctor_review"
	].includes(rx.status)) return false;
	if (needsPharmacyVetting(rx)) return false;
	return [
		"paid",
		"partial",
		"released"
	].includes(rx.release_status);
}
//#endregion
export { needsPharmacyVetting as n, canDispensePrescription as t };
