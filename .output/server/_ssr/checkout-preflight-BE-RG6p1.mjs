//#region node_modules/.nitro/vite/services/ssr/assets/checkout-preflight-BE-RG6p1.js
/**
* Pure checkout readiness rules shared by the payment status page and the
* server-side Paystack initialization guard. Keeping them here means the UI
* explains a blocked checkout with exactly the same rule the server enforces.
*/
var MIN_FEE_KOBO = 5e4;
function isVerified(status) {
	return [
		"active",
		"verified",
		"approved"
	].includes(String(status ?? "").toLowerCase());
}
function evaluateCheckoutReadiness(provider, activeAvailabilityCount) {
	const verified = isVerified(provider.verification_status);
	const active = provider.is_active !== false;
	const hasSlots = activeAvailabilityCount > 0;
	const feeOk = (provider.consultation_fee_kobo ?? 0) >= MIN_FEE_KOBO;
	const payoutOk = Boolean(provider.paystack_subaccount_code);
	return [
		{
			key: "verification",
			label: "Provider credentials verified",
			ok: verified,
			detail: verified ? "D-Coramed has approved this practitioner's credentials." : "This provider has not been approved by D-Coramed yet."
		},
		{
			key: "active",
			label: "Provider account active",
			ok: active,
			detail: active ? "The account is live and accepting patients." : "This provider is currently deactivated."
		},
		{
			key: "availability",
			label: "Consulting hours published",
			ok: hasSlots,
			detail: hasSlots ? "Weekly availability is published." : "This provider has not published consulting hours yet."
		},
		{
			key: "fee",
			label: "Session price set",
			ok: feeOk,
			detail: feeOk ? `Session price: ₦${Math.round((provider.consultation_fee_kobo ?? 0) / 100).toLocaleString("en-NG")}.` : "This provider has not set a valid consultation fee yet."
		},
		{
			key: "payout",
			label: "Payout account ready",
			ok: payoutOk,
			detail: payoutOk ? "Split payouts are configured for this provider." : "Payout setup is incomplete, so payment cannot be split to the provider."
		}
	];
}
function readinessBlocker(checks) {
	return checks.find((c) => !c.ok) ?? null;
}
//#endregion
export { evaluateCheckoutReadiness, readinessBlocker };
