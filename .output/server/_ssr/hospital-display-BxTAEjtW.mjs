//#region node_modules/.nitro/vite/services/ssr/assets/hospital-display-BxTAEjtW.js
/** The provider directory is global; hospital configuration never replaces it. */
function mergeHmoDirectory(global, local) {
	const names = /* @__PURE__ */ new Map();
	for (const provider of [...global, ...local]) if (provider.is_active) names.set(provider.name.trim().toLowerCase(), provider.name.trim());
	return [...names.values()].sort((a, b) => a.localeCompare(b));
}
function isPaidPrescription(rx) {
	return rx.status === "dispensed" || ["paid", "released"].includes(rx.release_status) && rx.amount_paid_kobo >= rx.amount_due_kobo;
}
//#endregion
export { mergeHmoDirectory as n, isPaidPrescription as t };
