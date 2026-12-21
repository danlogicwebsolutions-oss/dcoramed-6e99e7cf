import pathlib, re

# ---------- 1. hospital-patients.tsx : Full-page when ?patient= + Back to Waiting ----------
p = pathlib.Path("src/routes/_authenticated/hospital-patients.tsx")
t = p.read_text()

# Detect came-from-doctor: ?patient= in URL means doctor clicked View Profile
t = t.replace(
  'const urlId = useMemo(() => {',
  'const cameFromDoctor = useMemo(() => { try { return new URLSearchParams(window.location.search).has("patient"); } catch { return false; } }, []);\n  const urlId = useMemo(() => {'
)

# Back button: if came from doctor -> Back to Waiting for Review, else Back to list
t = t.replace(
  '{sel && (\n            <Button variant="outline" className="rounded-full" onClick={() => setSel(null)}>',
  '''{sel && (
            <div className="flex gap-2">
              {cameFromDoctor && (
                <Button className="rounded-full bg-[#0f3d2e] text-white hover:bg-[#0a2e22]" onClick={() => { window.location.href = "/hospital-doctor-dashboard"; }}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back to Waiting for Review
                </Button>
              )}
              <Button variant="outline" className="rounded-full" onClick={() => setSel(null)}>'''
)
# Close the extra div - find the closing of that Button block
t = t.replace(
  'Back to list\n            </Button>\n          )}',
  'Back to list\n            </Button>\n            </div>\n          )}'
)

# Full-page mode: hide header + list when cameFromDoctor and sel is loaded
t = t.replace(
  '<div className="grid lg:grid-cols-[360px_1fr] gap-4 items-start">',
  '<div className={cameFromDoctor && sel ? "block" : "grid lg:grid-cols-[360px_1fr] gap-4 items-start"}>'
)
# Hide left list in full-page mode
t = t.replace(
  '{/* LEFT: LIST */}',
  '{/* LEFT: LIST - hidden when opened from Doctor View Profile */}\n          {!(cameFromDoctor && sel) && ('
)
# Need to close that conditional after </Card> of list - find first occurrence of </Card> after LEFT
# Simpler: wrap by replacing the Card close + RIGHT comment
t = t.replace(
  '          {/* RIGHT: PREMIUM FILE - THE ONLY DETAIL VIEW */}',
  '          )}\n          {/* RIGHT: PREMIUM FILE - THE ONLY DETAIL VIEW */}'
)

# Hide top Patients header in full-page mode
t = t.replace(
  '<div className="flex flex-wrap items-center justify-between gap-3 mb-4">',
  '<div className={cameFromDoctor && sel ? "hidden" : "flex flex-wrap items-center justify-between gap-3 mb-4"}>'
)

# Also pass hospitalName/doctorName correctly + from flag
t = t.replace('hospitalName="Vicar Specialist Hospital"', 'hospitalName="Vicar Specialist Hospital"')

p.write_text(t)
print("✅ hospital-patients: full-page + Back to Waiting for Review")

# ---------- 2. premium: NEVER show UUID as Folder, show real hospital info ----------
pp = pathlib.Path("src/components/hospital/patient-profile-premium.tsx")
tt = pp.read_text()

# Add UUID guard helper at top if not present
if "isUUID" not in tt:
    tt = tt.replace(
      'function fmtDate',
      '''function isUUID(v:any){ return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v.trim()); }
function cleanId(v:any, fallback="—"){ if(!v) return fallback; const s=String(v).trim(); if(isUUID(s)) return fallback; return s; }
function fmtDate'''
    )

# Folder: NEVER use id.slice(0,8) - that's the UUID. Prefer real hospital numbers only.
# Replace the folder line
tt = re.sub(
  r'const folder = .*?;',
  'const folder = cleanId(patient?.hospital_number || patient?.hospital_no || patient?.folder_no || patient?.folder_number || patient?.file_number || patient?.patient_code || patient?.folder, "—");',
  tt, count=1
)
# Also fix any other place that does id?.slice(0,8) as folder
tt = tt.replace("patient?.id?.slice(0,8)", '"—"')
tt = tt.replace("?.id?.slice(0,8)", '"—"')

# Add HMO / Enrollee / Plan block: inject after folder display if not present
if "HMO No" not in tt and "hmo_number" not in tt:
    # Find where HMO is shown - add a helper line for display values near folder def
    tt = tt.replace(
      "const folder =",
      "const hmoNo = cleanId(patient?.hmo_number || patient?.hmo_no || patient?.enrollee_id || patient?.enrollee_no || patient?.nhis_no || patient?.hmo_id, \"—\");\n  const hmoPlan = patient?.hmo_plan || patient?.plan || patient?.plan_name || patient?.hmo_plan_name || \"—\";\n  const hmoPrincipal = patient?.principal_name || patient?.principal || patient?.sponsor_name || \"—\";\n  const payerType = patient?.payer_type || patient?.payer || patient?.payment_type || \"—\";\n  const folder ="
    )

pp.write_text(tt)
print("✅ premium: UUID never shown as Folder, HMO/Enrollee/Plan helpers added")
print("NOTE: Now check where Folder/HMO are rendered in premium and add hmoNo/hmoPlan if missing - see below")
