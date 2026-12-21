import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-reception.tsx")
t = p.read_text()

# --- 1. Principal insert: re-add 4 columns ---
old = 'hmo_principal_name: form.enrolleeType === "Dependant" ? (form.principal.trim() || null) : form.full_name.trim(),\n        hmo_principal_relationship: form.enrolleeType === "Dependant" ? (form.relationshipToPrincipal || null) : "Self",'
new = 'hmo_principal_name: form.enrolleeType === "Dependant" ? (form.principal.trim() || null) : form.full_name.trim(),\n        hmo_principal_relationship: form.enrolleeType === "Dependant" ? (form.relationshipToPrincipal || null) : "Self",\n        hmo_principal_id: form.enrolleeType === "Dependant" ? (form.principalId.trim() || null) : null,\n        enrollee_type: form.enrolleeType || "Principal",'

if old in t:
    t = t.replace(old, new)
    print("✅ Re-added hmo_principal_id + enrollee_type to principal insert")
else:
    print("⚠️ Principal insert pattern not found - paste lines 182-192")

# --- 2. Principal insert: NOK relationship + address ---
old2 = 'next_of_kin_name: form.nok.trim() || null, next_of_kin_phone: form.nokPhone.trim() || null,'
new2 = 'next_of_kin_name: form.nok.trim() || null, next_of_kin_phone: form.nokPhone.trim() || null,\n        next_of_kin_relationship: form.nokRelationship || null, next_of_kin_address: form.nokAddress.trim() || null,'
# Only replace first occurrence (principal insert) - dependants insert also has this line, handle separately
if old2 in t:
    t = t.replace(old2, new2, 1)
    print("✅ Re-added NOK relationship + address to principal insert")
else:
    print("⚠️ NOK line not found")

# --- 3. Dependants insert: re-add principal_id + enrollee_type ---
old3 = 'hmo_principal_name: form.full_name.trim() || patientOf(principalId)?.full_name || null, hmo_principal_relationship: dep.relationship,'
new3 = 'hmo_principal_name: form.full_name.trim() || patientOf(principalId)?.full_name || null, hmo_principal_relationship: dep.relationship,\n            hmo_principal_id: form.payer !== "private" ? (form.enrollee.trim() || null) : null, enrollee_type: "Dependant",'
if old3 in t:
    t = t.replace(old3, new3)
    print("✅ Re-added principal_id + enrollee_type to dependants insert")
else:
    print("⚠️ Dependants insert not found")

p.write_text(t)
print("Done")
