import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()

# A) Import if missing
if "PatientProfilePremium" not in t:
    t = t.replace('import { useCallback', 'import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";\nimport { useCallback', 1)

# B) hospitalName / doctorName - safe, no 'user' variable that may not exist
if "const hospitalName" not in t:
    for line in t.splitlines():
        if "const [fullProfile" in line:
            t = t.replace(line, line + '\n  const hospitalName = (fullProfile as any)?.hospital_name || "Dcoramed Hospital";\n  const doctorName = (fullProfile as any)?.doctor_name || "Doctor";')
            break

# C) Insert Premium block BEFORE the list block - NO deleting, NO split
anchor = '{view==="review" && !selected && ('
assert anchor in t, "anchor not found"
block = '''
      {/* ===== PREMIUM PATIENT FILE ===== */}
      {view==="review" && selected && fullProfile && (
        <PatientProfilePremium
          patient={{ ...(fullProfile as any), ...(selected as any), full_name: (fullProfile as any)?.full_name || (selected as any)?.full_name || (selected as any)?.name, hospital_number: (fullProfile as any)?.hospital_number || (fullProfile as any)?.hospital_no || (selected as any)?.hospital_number, phone: (fullProfile as any)?.phone || (selected as any)?.phone }}
          hospitalName={hospitalName}
          doctorName={doctorName}
          onClose={()=>{ setFullProfile(null); }}
        />
      )}
      {view==="review" && selected && !fullProfile && (
        <div className="p-4 bg-amber-50 border rounded-xl text-sm font-bold">Loading premium patient file…</div>
      )}
'''
t = t.replace(anchor, block + anchor, 1)
p.write_text(t)
print("clean insert done, PatientProfilePremium:", t.count("PatientProfilePremium"))
