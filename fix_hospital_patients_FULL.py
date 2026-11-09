import pathlib, re

# ---------- 1. FIX hospital-patients.tsx - THE REAL PAGE ----------
p = pathlib.Path("src/routes/_authenticated/hospital-patients.tsx")
t = p.read_text()
print("BEFORE len:", len(t))
print("vars: sel:", "sel" in t, "visits:", "visits" in t, "vitals:", "vitals" in t, "results:", "results" in t, "drugs:", "drugs" in t)

# A) Import Premium
if "PatientProfilePremium" not in t:
    # add after first import line
    lines = t.splitlines()
    for i,l in enumerate(lines):
        if l.startswith("import "):
            lines.insert(i, 'import { PatientProfilePremium } from "@/components/hospital/patient-profile-premium";')
            break
    t = "\n".join(lines)
    print("import added")

# B) Add toggle state next to sel state
if "showOldProfile" not in t:
    t = t.replace(
        "const [sel, setSel]",
        "const [showOldProfile, setShowOldProfile] = useState(false);\n  const [sel, setSel]",
        1
    )
    print("toggle state added")

# C) Find the detail panel: it starts where sel is rendered. Look for the right-side panel.
# In this file the detail is the second column - it contains "Latest vitals".
# Strategy: Insert Premium RIGHT BEFORE the old detail, and hide old detail unless showOldProfile=true.
# Find the first occurrence of the detail container - search for "Latest vitals" and walk back to the nearest "{sel"
idx_vitals = t.find("Latest vitals")
print("Latest vitals at char:", idx_vitals)
if idx_vitals != -1:
    # Find the start of the detail block: the nearest "{sel" before vitals
    idx_sel = t.rfind("{sel", 0, idx_vitals)
    # If not found, try "(sel" or "sel ?" or "sel &&"
    if idx_sel == -1:
        idx_sel = t.rfind("sel &&", 0, idx_vitals)
    print("Detail block start at:", idx_sel)
    if idx_sel != -1:
        premium = '''
      {/* ===== PREMIUM PATIENT FILE - REPLACES MESSY VIEW ===== */}
      {sel && !showOldProfile && (
        <>
          <div className="flex justify-end mb-2">
            <button onClick={()=>setShowOldProfile(true)} className="text-xs font-bold bg-white border px-3 py-1.5 rounded-full shadow">Show old view</button>
          </div>
          <PatientProfilePremium
            patient={{
              ...(sel as any),
              full_name: (sel as any)?.full_name || (sel as any)?.name,
              hospital_number: (sel as any)?.hospital_number || (sel as any)?.hospital_no || (sel as any)?.folder || (sel as any)?.folder_no || (sel as any)?.id,
              folder: (sel as any)?.folder || (sel as any)?.folder_no,
              phone: (sel as any)?.phone || (sel as any)?.phone_number,
              age: (sel as any)?.age,
              sex: (sel as any)?.sex || (sel as any)?.gender,
              gender: (sel as any)?.gender || (sel as any)?.sex,
              blood_group: (sel as any)?.blood_group || (sel as any)?.blood_type,
              blood_type: (sel as any)?.blood_type || (sel as any)?.blood_group,
              genotype: (sel as any)?.genotype,
              allergies: (sel as any)?.allergies,
              medical_history: (sel as any)?.medical_history || (sel as any)?.history,
              vitals: (typeof vitals !== "undefined" ? vitals : {}),
              labs: (typeof results !== "undefined" ? results : []),
              prescriptions: (typeof drugs !== "undefined" ? drugs : []),
              visits: (typeof visits !== "undefined" ? visits : []),
              created_at: (sel as any)?.created_at,
            }}
            hospitalName="Vicar Specialist Hospital"
            doctorName="Doctor"
            onClose={()=>setSel(null)}
          />
        </>
      )}
      {/* OLD DETAIL BELOW - hidden by default, Premium is now the main view */}
      {sel && showOldProfile && (
'''
        t = t[:idx_sel] + premium + t[idx_sel:]
        # Now we need to close the extra wrapper: the old block was {sel && ( ... )} - we opened {sel && showOldProfile && ( before it,
        # so we need to find its closing. Simplest safe fix: after insertion, the old block's opening "{sel" is now inside our wrapper.
        # To avoid unbalanced JSX, change that old opening from "{sel" to "{false && (" so it never renders, and our wrapper closes correctly.
        # Find the NEXT "{sel" after our inserted premium
        next_sel = t.find("{sel", idx_sel + len(premium))
        if next_sel != -1:
            # Replace only that one occurrence with a dead branch - old messy UI is fully hidden, Premium is the only view
            t = t[:next_sel] + "{false && (" + t[next_sel+len("{sel"):]
            print("✅ Old messy detail hidden with {false && ( - Premium is now the ONLY view")
        else:
            print("⚠️ Could not find old block opening - Premium inserted on top, old may still show below")
    else:
        print("❌ Could not find detail block start")
else:
    print("❌ Latest vitals not found")

p.write_text(t)
print("AFTER len:", len(t))
print("Premium count:", t.count("PatientProfilePremium"))

# ---------- 2. FIX DOCTOR DASHBOARD: Premium data was empty ----------
p2 = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t2 = p2.read_text()
# The sync effect may already exist - ensure it maps from selected.patient (queue item shape is {patient: {...}, chief_complaint, ...})
if "SYNC fullProfile from selected" not in t2:
    print("⚠️ Doctor sync missing - adding it")
    marker = "const [analytics, setAnalytics]"
    effect = '''
  useEffect(()=>{
    if ((selected as any) && !fullProfile) {
      const pat:any = (selected as any).patient || selected;
      setFullProfile({ ...pat, ...(selected as any), full_name: pat?.full_name || pat?.name, hospital_number: pat?.hospital_number || pat?.folder || pat?.hospital_no || pat?.id, phone: pat?.phone, age: pat?.age, sex: pat?.sex || pat?.gender, blood_group: pat?.blood_group || pat?.blood_type, genotype: pat?.genotype, allergies: pat?.allergies, medical_history: pat?.medical_history, vitals: (selected as any)?.vitals || pat?.vitals || {} });
    }
    if (!selected) setFullProfile(null);
  }, [selected]);
'''
    if marker in t2:
        t2 = t2.replace(marker, effect + "  " + marker, 1)
        p2.write_text(t2)
        print("✅ Doctor sync added")
else:
    print("✅ Doctor sync already exists")

print("DONE")
