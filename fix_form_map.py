import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-reception.tsx")
t = p.read_text()

# --- 1. ADD ONLY MISSING FIELDS TO LINE 76 ---
old_init = 'const [form, setForm] = useState({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", authorization: "" });'
new_init = 'const [form, setForm] = useState({ full_name: "", phone: "", email: "", gender: "", dob: "", address: "", nok: "", nokPhone: "", nokRelationship: "", nokAddress: "", history: "", payer: isNhisDesk ? "nhis" : "private", hmo: "", enrollee: "", plan: "", employer: "", principal: "", principalId: "", enrolleeType: "Principal", relationshipToPrincipal: "", authorization: "" });'

if old_init in t:
    t = t.replace(old_init, new_init)
    print("✅ Added enrolleeType, principalId, relationshipToPrincipal, nokRelationship, nokAddress to form")
else:
    print("⚠️ Init line changed - check line 76 manually")

# --- 2. REMAP UI TO YOUR EXISTING FIELD NAMES ---
# principalName -> principal (already in DB)
t = t.replace("form.principalName", "form.principal")
t = t.replace("principalName: e.target.value", "principal: e.target.value")
# nokName -> nok (already in DB)
t = t.replace("form.nokName", "form.nok")
t = t.replace("nokName: e.target.value", "nok: e.target.value")
# nokPhone already correct, keep it
# principalId already correct - it's the new field we just added

p.write_text(t)
print("✅ UI now uses form.principal + form.nok (your real fields)")

# Verify
import re
for line in t.split("\n"):
    if "Enrollee Type" in line or "form.principal" in line or "form.nok" in line or "enrolleeType" in line:
        print(line.strip()[:160])
