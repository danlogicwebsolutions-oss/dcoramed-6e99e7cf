//#region node_modules/.nitro/vite/services/ssr/assets/hospital-display-2HaPRRY2.js
/** The provider directory is global; hospital configuration never replaces it. */
function mergeHmoDirectory(global, local) {
	const names = /* @__PURE__ */ new Map();
	for (const provider of [...global, ...local]) if (provider.is_active) names.set(provider.name.trim().toLowerCase(), provider.name.trim());
	return [...names.values()].sort((a, b) => a.localeCompare(b));
}
function isPaidPrescription(rx) {
	if (rx.status === "dispensed") return true;
	if ([
		"paid",
		"released",
		"vetted"
	].includes(rx.release_status)) {
		if ((rx.amount_due_kobo || 0) <= 0) return true;
		return (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0);
	}
	if (rx.release_status === "partial" && (rx.amount_paid_kobo || 0) > 0 && (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0)) return true;
	if (rx.release_status === "awaiting_payment" && (rx.amount_due_kobo || 0) > 0 && (rx.amount_paid_kobo || 0) >= (rx.amount_due_kobo || 0)) return true;
	return false;
}
//#endregion
export { mergeHmoDirectory as n, isPaidPrescription as t };
