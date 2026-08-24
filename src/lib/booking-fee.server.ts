/**
 * Server-only booking fee arithmetic.
 *
 * Kept out of the *.functions.ts wrapper so the server-fn splitter never
 * loses the helper at runtime.
 */

export type FeeQuote = {
  providerId: string;
  providerName: string | null;
  feeKobo: number;
  feeNgn: number;
  commissionPercent: number;
  platformCommissionKobo: number;
  providerShareKobo: number;
  splitReady: boolean;
  nurseProviderId: string | null;
  nurseName: string | null;
  nurseFeeKobo: number;
  totalKobo: number;
  totalNgn: number;
};

export const DEFAULT_CONSULT_FEE_KOBO = 1_500_000;
export const DEFAULT_COMMISSION_PERCENT = 20;
export const DEFAULT_NURSE_FEE_KOBO = 500_000;

export function splitFee(feeKobo: number, commissionPercent: number) {
  const pct = Math.max(0, Math.min(100, commissionPercent));
  const platformCommissionKobo = Math.round((feeKobo * pct) / 100);
  return {
    commissionPercent: pct,
    platformCommissionKobo,
    providerShareKobo: feeKobo - platformCommissionKobo,
  };
}

/**
 * A nurse add-on is only chargeable when the nurse is a verified, active
 * account. Anything else quotes zero so a tampered id cannot inflate a bill.
 */
export async function quoteNurseFee(admin: any, nurseProviderId: string | null | undefined) {
  if (!nurseProviderId) return { nurseProviderId: null, nurseName: null, nurseFeeKobo: 0 };
  const { data: nurse } = await admin
    .from("providers")
    .select("id, full_name, consultation_fee_kobo, verification_status, is_active")
    .eq("id", nurseProviderId)
    .maybeSingle();
  if (!nurse) throw new Error("Selected nurse not found");
  const status = String(nurse.verification_status ?? "").toLowerCase();
  if (!["active", "verified", "approved"].includes(status) || nurse.is_active === false) {
    throw new Error("This nurse is not currently available.");
  }
  return {
    nurseProviderId: nurse.id as string,
    nurseName: (nurse.full_name ?? null) as string | null,
    nurseFeeKobo: (nurse.consultation_fee_kobo ?? DEFAULT_NURSE_FEE_KOBO) as number,
  };
}


export async function quoteBookingFee(
  admin: any,
  providerId: string,
  nurseProviderId?: string | null,
): Promise<FeeQuote> {
  const [{ data: provider }, { data: settings }, nurse] = await Promise.all([
    admin
      .from("providers")
      .select("id, full_name, consultation_fee_kobo, paystack_subaccount_code, verification_status, is_active")
      .eq("id", providerId)
      .maybeSingle(),
    admin.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle(),
    quoteNurseFee(admin, nurseProviderId),
  ]);

  if (!provider) throw new Error("Provider not found");
  const status = String(provider.verification_status ?? "").toLowerCase();
  if (!["active", "verified", "approved"].includes(status) || provider.is_active === false) {
    throw new Error("This provider is not currently accepting consultations.");
  }

  const feeKobo = provider.consultation_fee_kobo ?? DEFAULT_CONSULT_FEE_KOBO;
  const split = splitFee(feeKobo, settings?.platform_commission_percent ?? DEFAULT_COMMISSION_PERCENT);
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
    totalNgn: Math.round(totalKobo / 100),
  };
}

