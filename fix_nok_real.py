import pathlib, re

target = pathlib.Path("src/routes/_authenticated/hospital-reception.tsx")
t = target.read_text()
print(f"Fixing: {target} - has Enrollee? {'Enrollee' in t}")

# --- 1. ADD FIELDS TO form INITIAL STATE ---
# Find: useState({ ... payer: "private" ... }) - add our fields there
# Pattern: form initial object contains payer
if "enrolleeType" not in t:
    # Add to initial form object: after payer: "..." or payer: '...'
    t_new = re.sub(
        r"(payer:\s*[\"'][^\"']+[\"'],)",
        r"\1\n      enrolleeType: 'Principal',\n      principalName: '',\n      principalId: '',\n      relationshipToPrincipal: '',\n      nokName: '',\n      nokRelationship: '',\n      nokPhone: '',\n      nokAddress: '',",
        t, count=1
    )
    if t_new != t:
        t = t_new
        print("✅ Added fields to form state")
    else:
        print("⚠️ Could not find form init - paste head -n 80 of file")
        # Fallback: try any useState({
        t = re.sub(r"(useState\(\{\n)", r"\1      enrolleeType: 'Principal',\n      principalName: '',\n      principalId: '',\n      relationshipToPrincipal: '',\n      nokName: '',\n      nokRelationship: '',\n      nokPhone: '',\n      nokAddress: '',\n", t, count=1)

# --- 2. ADD UI - FOR ALL PAYER TYPES ---
# Insert RIGHT AFTER the Payer Type line (line 280), BEFORE HMO/NHIS conditional
UI = '''
              {/* ===== ENROLLEE TYPE + NEXT OF KIN - FOR ALL (Private / NHIS / HMO) ===== */}
              <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                <Label className="text-sm font-bold">Enrollee Type *</Label>
                <RadioGroup value={form.enrolleeType || 'Principal'} onValueChange={(v) => setForm({ ...form, enrolleeType: v })} className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2"><RadioGroupItem id="enr-principal" value="Principal" /><Label htmlFor="enr-principal">Principal (Self / Card owner)</Label></div>
                  <div className="flex items-center gap-2"><RadioGroupItem id="enr-dependant" value="Dependant" /><Label htmlFor="enr-dependant">Dependant</Label></div>
                </RadioGroup>
                {(form.enrolleeType === 'Dependant') && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div><Label className="text-sm">Principal / Sponsor Full Name *</Label><Input value={form.principalName || ''} onChange={(e) => setForm({ ...form, principalName: e.target.value })} placeholder="e.g. Igomu Onyilokwu Robert" /></div>
                    <div><Label className="text-sm">Principal NHIS / HMO ID {form.payer !== 'private' ? '*' : '(if any)'}</Label><Input value={form.principalId || ''} onChange={(e) => setForm({ ...form, principalId: e.target.value })} placeholder="e.g. 661553068" /></div>
                    <div><Label className="text-sm">Relationship to Principal *</Label><select value={form.relationshipToPrincipal || ''} onChange={(e) => setForm({ ...form, relationshipToPrincipal: e.target.value })} className="w-full border rounded px-3 py-2"><option value="">Choose...</option><option>Spouse</option><option>Child / Son</option><option>Child / Daughter</option><option>Parent</option><option>Sibling</option><option>Other</option></select></div>
                  </div>
                )}
              </div>

              <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                <Label className="text-sm font-bold">Next of Kin Information</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><Label className="text-sm">Next of Kin Full Name *</Label><Input value={form.nokName || ''} onChange={(e) => setForm({ ...form, nokName: e.target.value })} placeholder="Full name" /></div>
                  <div><Label className="text-sm">Relationship *</Label><select value={form.nokRelationship || ''} onChange={(e) => setForm({ ...form, nokRelationship: e.target.value })} className="w-full border rounded px-3 py-2"><option value="">Choose...</option><option>Spouse</option><option>Parent</option><option>Sibling</option><option>Child</option><option>Friend</option><option>Other</option></select></div>
                  <div><Label className="text-sm">Next of Kin Phone *</Label><Input value={form.nokPhone || ''} onChange={(e) => setForm({ ...form, nokPhone: e.target.value })} placeholder="0803..." /></div>
                  <div><Label className="text-sm">Next of Kin Address</Label><Input value={form.nokAddress || ''} onChange={(e) => setForm({ ...form, nokAddress: e.target.value })} placeholder="Address" /></div>
                </div>
              </div>
'''

if "Enrollee Type" not in t:
    lines = t.split("\n")
    inserted = False
    for i, line in enumerate(lines):
        if "Payer Type" in line and "RadioGroup" in line:
            # Insert after this line (line 280 in your file)
            lines.insert(i+1, UI)
            inserted = True
            print(f"✅ Inserted UI after Payer Type line {i+1}")
            break
    if not inserted:
        # Fallback: before HMO / NHIS Details
        for i, line in enumerate(lines):
            if "HMO / NHIS Details" in line:
                lines.insert(i, UI)
                inserted = True
                print("✅ Inserted UI before HMO Details (fallback)")
                break
    t = "\n".join(lines)
else:
    print("Already has Enrollee Type - skipping insert")

target.write_text(t)
print("Done")
