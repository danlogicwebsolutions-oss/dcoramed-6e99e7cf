import pathlib

# 1. Shared helper - single source of truth
p = pathlib.Path("src/lib/hospital-copay.ts")
p.write_text('''// NHIS / HMO copay: 10% per drug, per quantity. Private = 100% (full price).
export function isNhisPayer(payerType?: string | null, hmoName?: string | null) {
  const t = String(payerType || "").toLowerCase();
  if (t === "nhis" || t === "hmo" || t === "nhia") return true;
  const h = String(hmoName || "").toLowerCase();
  if (h.includes("nhis") || h.includes("nhia")) return true;
  return false;
}
export function copayPercentFor(payerType?: string | null, hmoName?: string | null) {
  return isNhisPayer(payerType, hmoName) ? 10 : 0;
}
// Returns what the PATIENT pays in kobo. NHIS = 10% of (unit * qty). Private = 100%.
export function patientDueKobo(unitPriceKobo: number, qty: number, payerType?: string | null, hmoName?: string | null) {
  const total = Math.round((Number(unitPriceKobo) || 0) * (Number(qty) || 1));
  if (isNhisPayer(payerType, hmoName)) return Math.round(total * 0.10);
  return total;
}
''')
print("helper created")

# 2. Doctor dashboard: set copay + amount_due at insert
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()
old = 'const bulk=prescriptionRows.map(r=>({ encounter_id:selected.id, hospital_id:hospitalId, prescribed_by:authData.user?.id ?? null, medication:r.drug_description, dosage:r.qty_once, frequency:`${r.time_freq} / ${r.freq_period}`, duration:`${r.presc_period} days`, quantity:Number(r.total_qty)||1, route:r.route||"oral", instructions:r.remarks||null, batch_number:batch, unit_price_kobo:Math.round((Number(r.price)||0)*100), payer_type:payerType, status: "pending_vetting", release_status: "awaiting_vetting", pharmacy_vetted_at: null }));'
new = 'const bulk=prescriptionRows.map(r=>{ const unitKobo=Math.round((Number(r.price)||0)*100); const qty=Number(r.total_qty)||1; const isNhis=["nhis","hmo","nhia"].includes(String(payerType||"").toLowerCase()); const copayPct=isNhis?10:0; const due=isNhis?Math.round(unitKobo*qty*0.10):unitKobo*qty; return { encounter_id:selected.id, hospital_id:hospitalId, prescribed_by:authData.user?.id ?? null, medication:r.drug_description, dosage:r.qty_once, frequency:`${r.time_freq} / ${r.freq_period}`, duration:`${r.presc_period} days`, quantity:qty, route:r.route||"oral", instructions:r.remarks||null, batch_number:batch, unit_price_kobo:unitKobo, payer_type:payerType, copay_percent:copayPct, amount_due_kobo:due, amount_paid_kobo:0, status: "pending_vetting", release_status: "awaiting_vetting", pharmacy_vetted_at: null }; });'
assert old in t, "doctor bulk insert not found"
t = t.replace(old, new)
p.write_text(t)
print("doctor patched")

# 3. Billing: 90% coverage / 10% copay (was 60/40)
p = pathlib.Path("src/routes/_authenticated/hospital-billing.tsx")
t = p.read_text()
old2 = "const coverage=Math.round(cartTotal*0.6);"
assert old2 in t, "billing coverage not found"
t = t.replace(old2, "const coverage=Math.round(cartTotal*0.9); // NHIS/NHIA covers 90%, patient pays 10% copay")
p.write_text(t)
print("billing patched")

# 4. NHIS Desk vetting list: show per-drug copay (was only full price)
p = pathlib.Path("src/routes/_authenticated/hospital-nhis-desk.tsx")
t = p.read_text()
old3 = '{r.unit_price_kobo?`₦${(r.unit_price_kobo/100).toLocaleString()} • `:""}'
if old3 in t:
    t = t.replace(old3, '{r.unit_price_kobo?`₦${(r.unit_price_kobo/100).toLocaleString()} • Copay 10%: ₦${(((r.unit_price_kobo*(r.quantity||1))*0.10)/100).toLocaleString()} • `:""}')
    p.write_text(t)
    print("nhis desk patched")
else:
    print("nhis desk display pattern not found - skipped, not fatal")
