//#region node_modules/.nitro/vite/services/ssr/assets/hospital-ai-pricing-DO_yrPYM.js
function aiCreditPurchase(credits) {
	if (!Number.isInteger(credits) || credits < 1 || credits > 1e4) throw new Error("Choose between 1 and 10,000 whole credits.");
	return {
		units: credits * 2,
		amountKobo: credits * 500 * 100
	};
}
function validAiPayment(tx, purchase) {
	const meta = tx.metadata;
	return tx.status === "success" && tx.reference === purchase.reference && tx.currency === "NGN" && tx.amount === purchase.amount_kobo && meta?.scope === "hospital_ai" && meta.hospital_id === purchase.hospital_id && meta.user_id === purchase.user_id;
}
//#endregion
export { validAiPayment as n, aiCreditPurchase as t };
