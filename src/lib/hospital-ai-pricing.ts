export const AI_REVIEW_CREDITS = 0.5;
export const AI_CREDIT_PRICE_NAIRA = 500;
export function aiCreditPurchase(credits: number) {
  if (!Number.isInteger(credits) || credits < 1 || credits > 10000) throw new Error("Choose between 1 and 10,000 whole credits.");
  return { units: credits * 2, amountKobo: credits * AI_CREDIT_PRICE_NAIRA * 100 };
}
export type AiPurchase = { hospital_id: string; user_id: string; reference: string; amount_kobo: number };
export function validAiPayment(tx: { status?: string; reference?: string; amount?: number; currency?: string; metadata?: unknown }, purchase: AiPurchase) {
  const meta = tx.metadata as Record<string, unknown> | null;
  return tx.status === "success" && tx.reference === purchase.reference && tx.currency === "NGN" && tx.amount === purchase.amount_kobo && meta?.scope === "hospital_ai" && meta.hospital_id === purchase.hospital_id && meta.user_id === purchase.user_id;
}