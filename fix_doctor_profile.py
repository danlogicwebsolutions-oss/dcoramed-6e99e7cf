import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()

# 1. Add showProfile state - profile is OFF by default
old = "  const [fullProfile, setFullProfile]=useState<any>(null);"
new = "  const [fullProfile, setFullProfile]=useState<any>(null);\n  const [showProfile, setShowProfile]=useState(false); // Profile only opens when doctor clicks button - never auto"
assert old in t; t = t.replace(old, new)
print("✅ showProfile state added")

# 2. Stop auto-opening profile when patient selected - keep data loading, but don't show it
old2 = """  useEffect(()=>{
    if ((selected as any) && !fullProfile) {
      const pat:any = (selected as any).patient || selected;
      setFullProfile({ ...pat, ...(selected as any), full_name: pat?.full_name || pat?.name, hospital_number: pat?.mrn || pat?.hospital_mrn || pat?.hospital_file_number || pat?.hospital_number || pat?.folder || pat?.hospital_no || pat?.folder_no || pat?.folder_number || pat?.file_number || pat?.patient_code || pat?.card_no || pat?.card_number || pat?.hospital_card_no || pat?.registration_no || pat?.reg_no, phone: pat?.phone, age: pat?.age, sex: pat?.sex || pat?.gender, blood_group: pat?.blood_group || pat?.blood_type, genotype: pat?.genotype, allergies: pat?.allergies, medical_history: pat?.medical_history, vitals: (selected as any)?.vitals || pat?.vitals || {} });
    }
    if (!selected) setFullProfile(null);
  }, [selected]);"""
new2 = """  useEffect(()=>{
    if (!selected) { setFullProfile(null); setShowProfile(false); }
  }, [selected]);"""
assert old2 in t; t = t.replace(old2, new2)
print("✅ Auto-open profile removed")

# 3. When opening patient - start with profile CLOSED, consultation neat
old3 = "    setSelected(item);\n    setView(\"consult\");"
new3 = "    setSelected(item);\n    setShowProfile(false);\n    setView(\"consult\");"
assert old3 in t; t = t.replace(old3, new3)

# 4. Back to queue also closes profile
old4 = """  const handleBackToQueue = () => {
    setSelected(null);"""
new4 = """  const handleBackToQueue = () => {
    setShowProfile(false);
    setSelected(null);"""
assert old4 in t; t = t.replace(old4, new4)
print("✅ Open / Back reset profile to closed")

# 5. Replace full-page profile with a right drawer - only when showProfile=true
old5 = """      {/* ===== PREMIUM PATIENT FILE ===== */}
      {(view==="review" || view==="consult") && selected && fullProfile && (
        <PatientProfilePremium"""
new5 = """      {/* ===== PATIENT PROFILE - DRAWER, only on button click, never full page ===== */}
      {(view==="review" || view==="consult") && selected && fullProfile && showProfile && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setShowProfile(false)} />
          <div className="relative w-full max-w-[560px] h-full bg-white shadow-2xl overflow-y-auto">
            <div className="sticky top-0 z-10 bg-white border-b px-3 py-2 flex justify-between items-center">
              <button onClick={()=>setShowProfile(false)} className="text-xs font-bold bg-slate-100 px-3 py-2 rounded-full">← Back to Consultation</button>
              <button onClick={()=>setShowProfile(false)} className="text-xs font-bold px-3 py-2 rounded-full border">✕ Close</button>
            </div>
        <PatientProfilePremium"""
assert old5 in t; t = t.replace(old5, new5)
print("✅ Profile now a drawer")

# 6. Close the drawer divs after PatientProfilePremium - find its closing
old6 = """          onClose={()=>{ setFullProfile(null); }}
        />
      )}"""
new6 = """          onClose={()=>{ setShowProfile(false); }}
        />
          </div>
        </div>
      )}"""
assert old6 in t; t = t.replace(old6, new6)
print("✅ Drawer close fixed - Close now goes back to consultation, not lose visit")

# 7. Loading placeholder should not show when profile closed
old7 = """      {(view==="review" || view==="consult") && selected && !fullProfile && (
        <div className="p-4 bg-amber-50 border rounded-xl text-sm font-bold">Loading premium patient file…</div>
      )}"""
new7 = """      {(view==="review" || view==="consult") && selected && !fullProfile && showProfile && (
        <div className="p-4 bg-amber-50 border rounded-xl text-sm font-bold">Loading patient profile…</div>
      )}"""
assert old7 in t; t = t.replace(old7, new7)

# 8. Consultation header: explicit Go Back + View Patient Profile button
old8 = """                    <Button size="icon" variant="outline" className="rounded-full h-8 w-8 mr-1" onClick={handleBackToQueue}><ArrowRight className="w-4 h-4 rotate-180"/></Button>"""
new8 = """                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold mr-1" onClick={handleBackToQueue}>← Go Back</Button>"""
assert old8 in t; t = t.replace(old8, new8)
print("✅ Go Back button added")

# Add profile button next to X in consultation header
old9 = """                  <Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4"/></Button>"""
new9 = """                  <div className="flex gap-2 items-center"><Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold border-blue-300" onClick={()=>setShowProfile(true)}>👤 View Patient Profile</Button><Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4"/></Button></div>"""
assert old9 in t; t = t.replace(old9, new9)
print("✅ View Patient Profile button added to consultation header")

p.write_text(t)
print("Done")
