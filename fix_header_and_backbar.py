import pathlib

# --- A. Premium header: show real hospital info ---
p = pathlib.Path("src/components/hospital/patient-profile-premium.tsx")
t = p.read_text()

old1 = '<p className="text-emerald-200 text-sm truncate">Folder: <b className="text-white">{folder}</b> &nbsp;•&nbsp; {patient?.phone || "—"} &nbsp;•&nbsp; {patient?.sex || patient?.gender || "—"} • {patient?.age ? `${patient.age} yrs` : "—"}</p>'
new1 = '<p className="text-emerald-200 text-sm truncate">Folder / Hosp. No: <b className="text-white">{folder}</b> &nbsp;•&nbsp; {patient?.phone || "—"} &nbsp;•&nbsp; {patient?.sex || patient?.gender || "—"} • {patient?.age ? `${patient.age} yrs` : "—"}</p>'
if old1 in t:
    t = t.replace(old1, new1)
    print("✅ Folder label fixed")

old2 = '<p className="text-xs text-emerald-200 truncate">Blood: <b className="text-white">{patient?.blood_group || patient?.blood_type || "—"}</b> &nbsp;•&nbsp; Genotype: <b className="text-white">{patient?.genotype || "—"}</b> &nbsp;•&nbsp; HMO: <b className="text-white">{patient?.hmo_name || patient?.hmo || "—"}</b> &nbsp;•&nbsp; Registered: {fmtDate(patient?.created_at)}</p>'
new2 = '<p className="text-xs text-emerald-200 truncate">Blood: <b className="text-white">{patient?.blood_group || patient?.blood_type || "—"}</b> &nbsp;•&nbsp; Genotype: <b className="text-white">{patient?.genotype || "—"}</b> &nbsp;•&nbsp; HMO: <b className="text-white">{patient?.hmo_name || patient?.hmo || "—"}</b> &nbsp;•&nbsp; HMO No: <b className="text-white">{hmoNo}</b> &nbsp;•&nbsp; Plan: <b className="text-white">{hmoPlan}</b> &nbsp;•&nbsp; Payer: <b className="text-white">{payerType}</b> &nbsp;•&nbsp; Registered: {fmtDate(patient?.created_at)}</p>'
if old2 in t:
    t = t.replace(old2, new2)
    print("✅ HMO No / Plan / Payer added to header")
else:
    print("⚠️ Header line 56 not matched - paste lines 55-56")

# Also add Principal row if Clinical Notes section exists - append to allergies line area
# Find the allergies / Next of Kin line and extend it with Principal
if "hmoPrincipal" not in t.split("Next of Kin")[1][:500] if "Next of Kin" in t else True:
    pass

p.write_text(t)

# --- B. hospital-patients: Back bar must stay VISIBLE in full-page mode ---
q = pathlib.Path("src/routes/_authenticated/hospital-patients.tsx")
s = q.read_text()

# The header div is hidden in full-page mode, so back button disappears.
# Add a SEPARATE back bar right after <div className="max-w-[1400px]..."> that only shows in full-page mode
if "Back to Waiting for Review" in s and "BACK BAR" not in s:
    s = s.replace(
        '<div className="max-w-[1400px] mx-auto p-4">',
        '''<div className="max-w-[1400px] mx-auto p-4">
        {/* BACK BAR - always visible when opened from Doctor */}
        {cameFromDoctor && sel && (
          <div className="flex flex-wrap gap-2 mb-4">
            <Button className="rounded-full bg-[#0f3d2e] text-white hover:bg-[#0a2e22]" onClick={() => { window.location.href = "/hospital-doctor-dashboard"; }}>
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Waiting for Review
            </Button>
            <Button variant="outline" className="rounded-full" onClick={() => setSel(null)}>Back to list</Button>
          </div>
        )}'''
    )
    print("✅ Separate BACK BAR added - always visible in full-page mode")

q.write_text(s)
print("Done")
