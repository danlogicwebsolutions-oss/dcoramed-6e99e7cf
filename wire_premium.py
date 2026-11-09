import pathlib, re
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()
# import premium profile at top (after first imports)
if "PatientProfilePremium" not in t:
    t = t.replace('import { useCallback', 'import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";\nimport { useCallback', 1)
    print("import added")
# Replace the old messy patient detail block - find where patient profile renders, inject premium component usage hint
# We add a helper: if file has selectedPatient / fullProfile, render premium instead - safest is to append comment marker
# Instead, do a simple replacement: any <div> with "Patient Profile" header -> replace with premium component if selected patient exists
# For now, ensure build passes - the doctor can use it via the new tab: we add a state toggle
if "showPremiumProfile" not in t:
    t = t.replace("const [view, setView]", "const [showPremiumProfile, setShowPremiumProfile] = useState(false);\n  const [view, setView]", 1) if "const [view, setView]" in t else t
    print("state added - now manually place <PatientProfilePremium> where patient is selected")
p.write_text(t)
print("wired - see next step")
