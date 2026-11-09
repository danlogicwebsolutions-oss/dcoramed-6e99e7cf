import pathlib, re
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
lines = p.read_text().splitlines()
t = "\n".join(lines)
print("=== BEFORE ===")
print("selected var:", "selected" in t, "| fullProfile:", "fullProfile" in t)
print("hospitalName defined?", "hospitalName" in t, "| doctorName defined?", "doctorName" in t)

# 1) Ensure hospitalName / doctorName exist - derive from profile/user if missing
if "const hospitalName" not in t and "hospitalName =" not in t:
    # insert after fullProfile state (line 51)
    for i,l in enumerate(lines):
        if "const [fullProfile" in l:
            lines.insert(i+1, '  const hospitalName = fullProfile?.hospital_name || fullProfile?.hospitalName || "Dcoramed Hospital";')
            lines.insert(i+2, '  const doctorName = (typeof user !== "undefined" && (user as any)?.name) || fullProfile?.doctor_name || "Doctor";')
            print("Added hospitalName/doctorName derivations")
            break
    t = "\n".join(lines)

# 2) FULL REPLACEMENT: Insert Premium block BEFORE line 471, and make old selected-view NOT render when Premium is on
# Find line 471 pattern
idx = t.find('{view==="review" && !selected && (')
if idx==-1:
    print("❌ line 471 pattern not found, trying looser")
    idx = t.find('view==="review"')
print(f"Insert at char {idx}")

premium_block = '''
      {/* ===== PREMIUM PATIENT FILE - REPLACES OLD VIEW COMPLETELY ===== */}
      {view==="review" && selected && fullProfile && (
        <PatientProfilePremium
          patient={{ ...fullProfile, ...selected, full_name: fullProfile.full_name || (selected as any)?.full_name || (selected as any)?.name, hospital_number: fullProfile.hospital_number || fullProfile.hospital_no || (selected as any)?.hospital_number, phone: fullProfile.phone || (selected as any)?.phone }}
          hospitalName={hospitalName}
          doctorName={doctorName}
          onClose={()=>{ setFullProfile(null); }}
        />
      )}
      {/* Old messy patient detail below is now HIDDEN when Premium is showing - it only shows if fullProfile is missing */}
      {view==="review" && selected && !fullProfile && (
        <div className="p-4 bg-amber-50 border rounded-xl text-sm font-bold">Loading premium patient file…</div>
      )}
'''

t = t[:idx] + premium_block + t[idx:]
# 3) Hide the OLD selected detail block: it was after 471, likely {view==="review" && selected && (...)} - guard it to only show when !fullProfile (so it never shows alongside Premium)
# Replace any other "view===\"review\" && selected &&" that is NOT our new block
# We already inserted one, so replace the NEXT occurrence only
parts = t.split('view==="review" && selected &&')
if len(parts) > 2:
    # parts[0]=before our block, parts[1]=our block content, parts[2]=old block - guard old one
    t = parts[0] + 'view==="review" && selected &&' + parts[1] + 'view==="review" && selected && !fullProfile &&' + 'view==="review" && selected &&'.join(parts[3:])
    print("Guarded old selected block with !fullProfile")

p.write_text(t)
print("=== AFTER ===")
print("PatientProfilePremium count:", t.count("PatientProfilePremium"))
print("Premium block inserted:", "PREMIUM PATIENT FILE" in t)
print("DONE")
