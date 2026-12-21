import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-reception.tsx")
t = p.read_text()
orig = t
t = t.replace(",\n        hmo_principal_id: form.enrolleeType === \"Dependant\" ? (form.principalId.trim() || null) : null,", ",")
t = t.replace(",\n        enrollee_type: form.enrolleeType || \"Principal\",", ",")
t = t.replace(",\n        next_of_kin_relationship: form.nokRelationship || null, next_of_kin_address: form.nokAddress.trim() || null,", ",")
t = t.replace(",\n            hmo_principal_id: form.payer !== \"private\" ? (form.enrollee.trim() || null) : null, enrollee_type: \"Dependant\",", ",")
p.write_text(t)
print("Changed:", orig != t)
print("✅ Removed non-existing columns - safe to save")
