import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-reception.tsx")
t = p.read_text()

# --- 1. FIX PRINCIPAL INSERT (line ~186) - for ALL payer types ---
old = 'hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null, hmo_principal_name: form.payer !== "private" ? form.full_name.trim() : null, created_by: user?.id ?? null'
new = '''hmo_employer: form.payer !== "private" ? form.employer.trim() || null : null,
        hmo_principal_name: form.enrolleeType === "Dependant" ? (form.principal.trim() || null) : form.full_name.trim(),
        hmo_principal_relationship: form.enrolleeType === "Dependant" ? (form.relationshipToPrincipal || null) : "Self",
        hmo_principal_id: form.enrolleeType === "Dependant" ? (form.principalId.trim() || null) : null,
        enrollee_type: form.enrolleeType || "Principal",
        next_of_kin_name: form.nok.trim() || null, next_of_kin_phone: form.nokPhone.trim() || null,
        next_of_kin_relationship: form.nokRelationship || null, next_of_kin_address: form.nokAddress.trim() || null,
        created_by: user?.id ?? null'''

if old in t:
    t = t.replace(old, new)
    print("✅ Fixed principal insert - NOK + Principal now saved for Private + NHIS + HMO")
else:
    print("⚠️ Principal insert not found exactly - paste lines 182-190")

# --- 2. FIX DEPENDANTS INSERT (line ~198) - keep principal = this patient ---
old2 = 'hmo_principal_name: form.full_name.trim() || patientOf(principalId)?.full_name || null, hmo_principal_relationship: dep.relationship, created_by: user?.id ?? null'
new2 = '''hmo_principal_name: form.full_name.trim() || patientOf(principalId)?.full_name || null, hmo_principal_relationship: dep.relationship,
            hmo_principal_id: form.payer !== "private" ? (form.enrollee.trim() || null) : null, enrollee_type: "Dependant",
            next_of_kin_name: form.nok.trim() || null, next_of_kin_phone: form.nokPhone.trim() || null, created_by: user?.id ?? null'''
if old2 in t:
    t = t.replace(old2, new2)
    print("✅ Fixed dependants insert")
else:
    print("⚠️ Dependants insert not found")

# --- 3. FIX RESET - it was wiping new fields (would crash next register) ---
old_reset = 'setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", authorization: "" });'
new_reset = 'setForm({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", nokRelationship: "", nokAddress: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", principalId: "", enrolleeType: "Principal", relationshipToPrincipal: "", authorization: "" });'
if old_reset in t:
    t = t.replace(old_reset, new_reset)
    print("✅ Fixed reset to keep new fields")
else:
    print("⚠️ Reset line not found")

p.write_text(t)
print("Done")
