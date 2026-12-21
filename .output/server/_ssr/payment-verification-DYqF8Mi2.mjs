//#region node_modules/.nitro/vite/services/ssr/assets/payment-verification-DYqF8Mi2.js
function validateWalletPayment(tx, reference, userId) {
	if (tx.status !== "success" || tx.currency !== "NGN" || tx.reference !== reference || !Number.isSafeInteger(tx.amount) || Number(tx.amount) <= 0) throw new Error("Payment verification failed");
	if (tx.metadata?.user_id !== userId) throw new Error("This payment belongs to another account");
}
function validHospitalPayment(tx, reference, invoiceId, amount) {
	return tx.status === "success" && tx.currency === "NGN" && tx.reference === reference && tx.amount === amount && tx.metadata?.hospital_invoice_id === invoiceId;
}
//#endregion
export { validateWalletPayment as n, validHospitalPayment as t };
