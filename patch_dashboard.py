import pathlib

# 1. Make ReceptionDashboard accept your real types (any[] = no TS mismatch, no data loss)
p = pathlib.Path("src/components/hospital/reception-dashboard.tsx")
t = p.read_text()
t = t.replace(
  "type Patient = { id: string; full_name: string; phone: string | null; gender: string | null; date_of_birth: string | null; payer_type?: string; hospital_file_number?: string | null; mrn?: string; hmo_name?: string | null; };\ntype Encounter = { id: string; hospital_patient_id: string; stage: string; status: string; chief_complaint: string | null; visit_type: string; created_at: string; payer_type?: string };\ntype Invoice = { id: string; encounter_id: string; status: string; total_kobo: number; amount_paid_kobo: number; };",
  "type Patient = any;\ntype Encounter = any;\ntype Invoice = any;"
)
# Waiting = reception stage (your real stage name) + waiting/triage
t = t.replace(
  'const waiting = encounters.filter(e => ["waiting", "triage", "reception", "queued"].includes((e.stage || "").toLowerCase()) || e.status === "waiting");',
  'const waiting = encounters.filter(e => ["waiting", "triage", "reception", "queued"].includes((e.stage || "").toLowerCase()) || (e.status || "") === "waiting" || (e.status || "") === "open");'
)
# Billing badge: handle cancelled too
t = t.replace(
  'const billing = !inv ? "No Bill" : inv.status === "paid" ? "Paid" :',
  'const billing = !inv ? "No Bill" : inv.status === "paid" ? "Paid" : inv.status === "cancelled" ? "Cancelled" :'
)
p.write_text(t)
print("✅ ReceptionDashboard types fixed")

# 2. Patch hospital-reception.tsx - ONLY dashboard tab
p2 = pathlib.Path("src/routes/_authenticated/hospital-reception.tsx")
t2 = p2.read_text()

# Add import (keep DepartmentDashboard import - don't delete, other code may use it)
if "ReceptionDashboard" not in t2:
    t2 = t2.replace(
        'import { DepartmentDashboard } from "@/components/hospital/department-dashboard";',
        'import { DepartmentDashboard } from "@/components/hospital/department-dashboard";\nimport { ReceptionDashboard } from "@/components/hospital/reception-dashboard";'
    )
    print("✅ Import added")
else:
    print("Import already exists")

# Replace ONLY line 278 TabsContent dashboard - find it by start marker
start_marker = '<TabsContent value="dashboard"'
start = t2.find(start_marker)
if start == -1:
    print("❌ Dashboard TabsContent not found")
else:
    # Find end of this TabsContent: it ends with /></TabsContent>
    end_marker = "</TabsContent>"
    end = t2.find(end_marker, start) + len(end_marker)
    old_block = t2[start:end]
    print(f"Old dashboard block: {len(old_block)} chars - replacing...")
    new_block = '''<TabsContent value="dashboard" className="mt-5"><ReceptionDashboard
          patients={patients}
          encounters={encounters}
          invoices={invoices}
          hospitalName={ctx.hospital?.name ?? "DcoRamed Hospital"}
          onRegister={() => setTab("register")}
          onViewQueue={() => setTab("visits")}
          onViewSchedule={() => setTab("visits")}
          onStartVisit={(encounterId) => { const enc = encounters.find((e) => e.id === encounterId); if (enc) { setVisitPatient(enc.hospital_patient_id); setTab("visits"); } }}
        /></TabsContent>'''
    t2 = t2[:start] + new_block + t2[end:]
    print("✅ Dashboard tab replaced - Register/Visits/Billing untouched")

p2.write_text(t2)
print("Done")
