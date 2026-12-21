//#region node_modules/.nitro/vite/services/ssr/assets/pharmacy-workflow-Cokk5ZNc.js
function needsPharmacyVetting(rx) {
	return rx.status === "pending_vetting" || ["pending", "pharmacy_pending"].includes(rx.status) && !rx.pharmacy_vetted_at && ["awaiting_bill", "awaiting_vetting"].includes(rx.release_status);
}
function canDispensePrescription(rx, stage) {
	if (stage !== "pharmacy") return false;
	if ([
		"pending_vetting",
		"pending_nhis_approval",
		"rejected_nhis",
		"dispensed"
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
