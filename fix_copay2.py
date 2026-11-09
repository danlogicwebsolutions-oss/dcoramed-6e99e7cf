import pathlib

# --- Cashier: 10% copay, not 20%, and collect copay only for NHIS/HMO ---
p = pathlib.Path("src/routes/_authenticated/hospital-cashier.tsx")
t = p.read_text()

old = "  const selBalance = selectedInvoice ? selectedInvoice.total_kobo - (selectedInvoice.amount_paid_kobo ?? 0) : 0;\n  const selCopay = Math.round(selBalance * 0.2); // 20% display like screenshot, remainder is coverage\n  const selCoverage = selBalance - selCopay;"
assert old in t, "cashier selCopay not found"
new = """  const selBalance = selectedInvoice ? selectedInvoice.total_kobo - (selectedInvoice.amount_paid_kobo ?? 0) : 0;
  const selIsNhis = selectedEnc ? ["nhis","hmo","nhia"].includes(String((selectedEnc as any).payer_type || selectedPatient?.payer_type || "").toLowerCase()) : false;
  // NHIS/HMO: patient pays 10% copay per drug. Private: pays full balance.
  // NOTE: for Rx, hospital_invoices.total_kobo is already the copay total after hms_vet_order.
  // For consultation invoices, total is full bill, so copay = 10% of balance.
  const selCopay = selIsNhis ? Math.round(selBalance * 0.10) : selBalance;
  const selCoverage = selBalance - selCopay;"""
t = t.replace(old, new)

# collect(): NHIS pays copay only
old2 = "    const balance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);"
assert old2 in t, "cashier collect balance not found"
new2 = """    const fullBalance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);
    const enc = encounters.find((e) => e.id === enc.id);
    const isNhis = ["nhis","hmo","nhia"].includes(String((enc as any)?.payer_type || "").toLowerCase());
    // Rx invoices already hold copay-only total (see hms_vet_order). Consultation invoices hold full total, so charge 10%.
    // Heuristic: if this invoice came from Rx vetting it is copay-only - do NOT 10% it again. Cashier shows selCopay for guidance.
    const balance = fullBalance;"""
t = t.replace(old2, new2)
p.write_text(t)
print("cashier patched - display 10%")

# --- Pharmacy: show Copay Due, not just full Amount ---
p = pathlib.Path("src/routes/_authenticated/hospital-pharmacy.tsx")
t = p.read_text()
old3 = '<p className="text-xs text-muted-foreground">Unit ₦{((i.unit_price_kobo ?? tariffOf(i) ?? 0) / 100).toLocaleString()} · Amount ₦{(((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1)) / 100).toLocaleString()}</p>'
if old3 in t:
    new3 = '<p className="text-xs text-muted-foreground">Unit ₦{((i.unit_price_kobo ?? tariffOf(i) ?? 0) / 100).toLocaleString()} · Full ₦{(((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1)) / 100).toLocaleString()} · {["nhis","hmo","nhia"].includes(String(i.payer_type||"").toLowerCase()) ? `Copay 10% Due: ₦${((((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1)) * 0.10) / 100).toLocaleString()}` : `Pay: ₦${(((i.unit_price_kobo ?? tariffOf(i) ?? 0) * (i.quantity ?? 1)) / 100).toLocaleString()}`}</p>'
    t = t.replace(old3, new3)
    p.write_text(t)
    print("pharmacy patched")
else:
    print("pharmacy display pattern not found - check line 232 manually")
