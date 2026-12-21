import pathlib

# --- 1. Premium: Folder = mrn, HMO No = hmo_enrollee_id, Plan = hmo_plan_type ---
p = pathlib.Path("src/components/hospital/patient-profile-premium.tsx")
t = p.read_text()

# Folder: mrn FIRST - that's the real hospital number
t = t.replace(
  'const folder = cleanId(patient?.hospital_number || patient?.hospital_no || patient?.folder_no || patient?.folder_number || patient?.file_number || patient?.patient_code || patient?.folder, "—");',
  'const folder = cleanId(patient?.mrn || patient?.hospital_mrn || patient?.hospital_file_number || patient?.hospital_number || patient?.hospital_no || patient?.folder_no || patient?.folder_number || patient?.file_number || patient?.patient_code || patient?.folder, "—");'
)
# Fallback if folder line has different shape - regex replace any folder = cleanId(...)
import re
if "patient?.mrn" not in t:
    t = re.sub(r'const folder = cleanId\([^;]+;', 'const folder = cleanId(patient?.mrn || patient?.hospital_mrn || patient?.hospital_file_number || patient?.hospital_number || patient?.hospital_no || patient?.folder_no || patient?.folder_number || patient?.file_number || patient?.patient_code || patient?.folder, "—");', t, count=1)

# HMO No: hmo_enrollee_id FIRST
t = t.replace(
  'const hmoNo = cleanId(patient?.hmo_number || patient?.hmo_no || patient?.enrollee_id || patient?.enrollee_no || patient?.nhis_no || patient?.hmo_id, "—");',
  'const hmoNo = cleanId(patient?.hmo_enrollee_id || patient?.enrollee_id || patient?.hmo_number || patient?.hmo_no || patient?.enrollee_no || patient?.nhis_id || patient?.nhis_no || patient?.hmo_id || patient?.policy_number, "—");'
)
if "hmo_enrollee_id" not in t.split("const hmoNo")[1][:300] if "const hmoNo" in t else True:
    t = re.sub(r'const hmoNo = cleanId\([^;]+;', 'const hmoNo = cleanId(patient?.hmo_enrollee_id || patient?.enrollee_id || patient?.hmo_number || patient?.hmo_no || patient?.enrollee_no || patient?.nhis_id || patient?.nhis_no || patient?.hmo_id || patient?.policy_number, "—");', t, count=1)

# Plan: hmo_plan_type / plan_type / hmo_plan
t = t.replace(
  'const hmoPlan = patient?.hmo_plan || patient?.plan || patient?.plan_name || patient?.hmo_plan_name || "—";',
  'const hmoPlan = patient?.hmo_plan_type || patient?.plan_type || patient?.hmo_plan || patient?.plan || patient?.plan_name || patient?.hmo_plan_name || "—";'
)
if "hmo_plan_type" not in t.split("const hmoPlan")[1][:300] if "const hmoPlan" in t else True:
    t = re.sub(r'const hmoPlan = [^;]+;', 'const hmoPlan = patient?.hmo_plan_type || patient?.plan_type || patient?.hmo_plan || patient?.plan || patient?.plan_name || patient?.hmo_plan_name || "—";', t, count=1)

# Principal: hmo_principal_name / principal_name
t = t.replace(
  'const hmoPrincipal = patient?.principal_name || patient?.principal || patient?.sponsor_name || "—";',
  'const hmoPrincipal = patient?.hmo_principal_name || patient?.principal_name || patient?.principal || patient?.sponsor_name || "—";'
)

# patientFlat: hospital_number should also pull mrn
t = t.replace(
  "hospital_number: _pat?.hospital_number || _pat?.folder || _raw?.hospital_number",
  "hospital_number: _pat?.mrn || _pat?.hospital_mrn || _pat?.hospital_file_number || _pat?.hospital_number || _pat?.folder || _raw?.mrn || _raw?.hospital_number"
)

# Header: also show MRN + Enrollee in Overview if it has a details grid - add Principal to header line 2
t = t.replace(
  "Plan: <b className=\"text-white\">{hmoPlan}</b>",
  "Plan: <b className=\"text-white\">{hmoPlan}</b> &nbsp;•&nbsp; Principal: <b className=\"text-white\">{hmoPrincipal}</b>"
)

p.write_text(t)
print("✅ premium: Folder=mrn, HMO No=hmo_enrollee_id, Plan=hmo_plan_type, Principal=hmo_principal_name")

# --- 2. Doctor dashboard + hospital-patients: pass mrn through ---
for fname in ["src/routes/_authenticated/hospital-doctor-dashboard.tsx", "src/routes/_authenticated/hospital-patients.tsx"]:
    q = pathlib.Path(fname)
    s = q.read_text()
    # Ensure mrn is passed as hospital_number
    s = s.replace(
      "hospital_number: pat?.hospital_number",
      "hospital_number: pat?.mrn || pat?.hospital_mrn || pat?.hospital_file_number || pat?.hospital_number"
    )
    q.write_text(s)
    print(f"✅ {fname} - mrn passed through")
