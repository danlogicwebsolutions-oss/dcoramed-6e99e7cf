import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-cashier.tsx")
t = p.read_text()
old = """    const fullBalance = inv.total_kobo - (inv.amount_paid_kobo ?? 0);
    const enc = encounters.find((e) => e.id === enc.id);
    const isNhis = ["nhis","hmo","nhia"].includes(String((enc as any)?.payer_type || "").toLowerCase());
    // Rx invoices already hold copay-only total (see hms_vet_order). Consultation invoices hold full total, so charge 10%.
    // Heuristic: if this invoice came from Rx vetting it is copay-only - do NOT 10% it again. Cashier shows selCopay for guidance.
    const balance = fullBalance;"""
assert old in t, "buggy block not found"
new = """    const balance = inv.total_kobo - (inv.amount_paid_kobo ?? 0); // Rx invoices already hold copay-only total (hms_vet_order). Do NOT 10% again here."""
t = t.replace(old, new)
# Also fix selCopay double-10%: if invoice total is already copay, selCopay must = balance, not 10% of balance
old2 = "  const selCopay = selIsNhis ? Math.round(selBalance * 0.10) : selBalance;"
if old2 in t:
    t = t.replace(old2, "  const selCopay = selBalance; // total_kobo is already copay for vetted Rx (hms_vet_order). Display only.")
p.write_text(t)
print("fixed")
