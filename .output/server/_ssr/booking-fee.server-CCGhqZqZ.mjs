//#region node_modules/.nitro/vite/services/ssr/assets/booking-fee.server-CCGhqZqZ.js
function splitFee(feeKobo, commissionPercent) {
	const pct = Math.max(0, Math.min(100, commissionPercent));
	const platformCommissionKobo = Math.round(feeKobo * pct / 100);
	return {
		commissionPercent: pct,
		platformCommissionKobo,
		providerShareKobo: feeKobo - platformCommissionKobo
	};
}
/**
* A nurse add-on is only chargeable when the nurse is a verified, active
* account. Anything else quotes zero so a tampered id cannot inflate a bill.
*/
async function quoteNurseFee(admin, nurseProviderId) {
	if (!nurseProviderId) return {
		nurseProviderId: null,
		nurseName: null,
		nurseFeeKobo: 0
	};
	const { data: nurse } = await admin.from("providers").select("id, full_name, consultation_fee_kobo, verification_status, is_active").eq("id", nurseProviderId).maybeSingle();
	if (!nurse) throw new Error("Selected nurse not found");
	const status = String(nurse.verification_status ?? "").toLowerCase();
	if (![
		"active",
		"verified",
		"approved"
	].includes(status) || nurse.is_active === false) throw new Error("This nurse is not currently available.");
	return {
		nurseProviderId: nurse.id,
		nurseName: nurse.full_name ?? null,
		nurseFeeKobo: nurse.consultation_fee_kobo ?? 5e5
	};
}
async function quoteBookingFee(admin, providerId, nurseProviderId) {
	const [{ data: provider }, { data: settings }, nurse] = await Promise.all([
		admin.from("providers").select("id, full_name, consultation_fee_kobo, paystack_subaccount_code, verification_status, is_active").eq("id", providerId).maybeSingle(),
		admin.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle(),
		quoteNurseFee(admin, nurseProviderId)
	]);
	if (!provider) throw new Error("Provider not found");
	const status = String(provider.verification_status ?? "").toLowerCase();
	if (![
		"active",
		"verified",
		"approved"
	].includes(status) || provider.is_active === false) throw new Error("This provider is not currently accepting consultations.");
	const feeKobo = provider.consultation_fee_kobo ?? 15e5;
	const split = splitFee(feeKobo, settings?.platform_commission_percent ?? 20);
	const totalKobo = feeKobo + nurse.nurseFeeKobo;
	return {
		providerId: provider.id,
		providerName: provider.full_name ?? null,
		feeKobo,
		feeNgn: Math.round(feeKobo / 100),
		splitReady: Boolean(provider.paystack_subaccount_code),
		...split,
		...nurse,
		totalKobo,
		totalNgn: Math.round(totalKobo / 100)
	};
}
//#endregion
export { quoteBookingFee, quoteNurseFee };
