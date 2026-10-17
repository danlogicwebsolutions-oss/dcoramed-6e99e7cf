export type VerifiedPayment = { status?: string; amount?: number; reference?: string; currency?: string; metadata?: { user_id?: string; hospital_invoice_id?: string } };
export function validateWalletPayment(tx: VerifiedPayment, reference: string, userId: string) {
  if (tx.status !== "success" || tx.currency !== "NGN" || tx.reference !== reference || !Number.isSafeInteger(tx.amount) || Number(tx.amount) <= 0) throw new Error("Payment verification failed");
  if (tx.metadata?.user_id !== userId) throw new Error("This payment belongs to another account");
}
export function validHospitalPayment(tx: VerifiedPayment, reference: string, invoiceId: string, amount: number) {
  return tx.status === "success" && tx.currency === "NGN" && tx.reference === reference && tx.amount === amount && tx.metadata?.hospital_invoice_id === invoiceId;
}