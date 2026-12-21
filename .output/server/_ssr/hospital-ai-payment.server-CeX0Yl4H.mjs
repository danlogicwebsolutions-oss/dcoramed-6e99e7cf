import { n as validAiPayment } from "./hospital-ai-pricing-DO_yrPYM.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-ai-payment.server-CeX0Yl4H.js
/** Caller must verify Paystack's signature or retrieve this transaction from Paystack. */
async function settleAiPayment(db, tx) {
	const { data: purchase, error } = await db.from("hospital_ai_topups").select("hospital_id,user_id,reference,amount_kobo,status").eq("reference", tx.reference).maybeSingle();
	if (error) throw new Error("Could not read AI credit purchase.");
	if (!purchase || !validAiPayment(tx, purchase)) throw new Error("AI credit payment does not match its purchase.");
	if (!db.rpc) throw new Error("AI credit settlement unavailable.");
	if ((await db.rpc("hms_credit_ai_topup", {
		_reference: purchase.reference,
		_amount_kobo: purchase.amount_kobo,
		_hospital_id: purchase.hospital_id,
		_user_id: purchase.user_id
	})).error) throw new Error("Could not credit the AI purchase. Payment can be verified again safely.");
}
//#endregion
export { settleAiPayment };
