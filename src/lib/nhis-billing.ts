// src/lib/nhis-billing.ts - NEW TARIFF SYSTEM
import { supabase } from "@/lib/supabase"

export function calculateNhisBilling(nhisPrice: number, privatePrice: number, covered: boolean, payer: string) {
  if (![nhisPrice, privatePrice].every((n) => Number.isFinite(n) && n >= 0)) throw new Error("Invalid service price");
  const isHmo = payer !== 'private' && payer !== '';
  const totalKobo = Math.round((isHmo && covered ? nhisPrice : privatePrice) * 100);
  // NHIS = 10% co-pay, other HMOs = 0-20% depending on plan, private = 100%
  const coPayRate = payer === 'nhis' ? 0.1 : payer !== 'private' ? 0.1 : 1.0;
  const patientKobo = isHmo && covered ? Math.round(totalKobo * coPayRate) : totalKobo;
  return { totalKobo, patientKobo, coveredKobo: totalKobo - patientKobo };
}

export async function getTariffPrice(hospitalId: string, masterItemId: string, hmoCode: string | null) {
  const { data: hmo } = hmoCode ? await supabase.from('hmos').select('id').eq('code', hmoCode).single() : { data: null };
  const { data } = await supabase.rpc('get_tariff_price', {
    p_hospital_id: hospitalId,
    p_master_id: masterItemId,
    p_hmo_id: hmo?.id || null
  });
  return data || 0;
}

export function validateHospitalRegistration(input: { payer: string; phone: string; nhisId: string; authorization: string; nhisDesk: boolean }) {
  if (!input.phone.trim()) return "Phone number is required";
  if (!["nhis","hmo","private"].includes(input.payer)) return "Choose a payer type";
  if (input.nhisDesk && !["nhis","hmo"].includes(input.payer)) return "NHIS front desk registers NHIS/HMO patients only";
  if (input.payer === "nhis" && !input.nhisId.trim()) return "NHIS ID is required";
  if (input.payer === "nhis" && !input.authorization.trim()) return "Authorization code is required";
  return null;
}
