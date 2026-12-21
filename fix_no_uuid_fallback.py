import pathlib
for f in ["src/routes/_authenticated/hospital-doctor-dashboard.tsx", "src/routes/_authenticated/hospital-patients.tsx", "src/components/hospital/patient-profile-premium.tsx"]:
    p = pathlib.Path(f)
    t = p.read_text()
    # Remove || pat?.id / || patient?.id / || ...?.id as hospital_number fallback
    t = t.replace(" || pat?.hospital_no || pat?.id", " || pat?.hospital_no")
    t = t.replace(" || pat?.id", "")
    t = t.replace(" || patient?.id", "")
    # Broaden folder search: check every possible column name
    t = t.replace(
      "hospital_number: pat?.hospital_number || pat?.folder || pat?.hospital_no",
      "hospital_number: pat?.hospital_number || pat?.folder || pat?.hospital_no || pat?.folder_no || pat?.folder_number || pat?.file_number || pat?.patient_code || pat?.card_no || pat?.card_number || pat?.hospital_card_no || pat?.registration_no || pat?.reg_no"
    )
    p.write_text(t)
    print(f"✅ {f} - removed id fallback")
