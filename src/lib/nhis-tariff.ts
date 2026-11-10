// NHIS ONLY. HMO logic lives elsewhere and is untouched.
export type NhisTariff = {
  code: string; drug: string; dosage_form: string;
  strengths: string; presentation: string;
  price: number; percentage: number;
};
export function nhisPatientDueKobo(tariff: Pick<NhisTariff,'price'|'percentage'>, qty: number) {
  const totalKobo = Math.round(Number(tariff.price || 0) * 100 * (Number(qty) || 1));
  const pct = Number(tariff.percentage ?? 10) / 100;
  return Math.round(totalKobo * pct);
}
export function isNhisOnly(payerType?: string | null) {
  return String(payerType || '').toLowerCase() === 'nhis';
}
export function parseNhisCsv(text: string) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  return lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
    return {
      code: (cols[0] || '').toUpperCase(),
      drug: cols[1] || '',
      dosage_form: cols[2] || '',
      strengths: cols[3] || '',
      presentation: cols[4] || '',
      price: parseFloat(cols[5]) || 0,
      percentage: parseFloat(cols[6]) || 10,
    };
  }).filter(r => r.code && r.drug);
}
