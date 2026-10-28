import { createFileRoute } from '@tanstack/react-router'
import { PageShell } from '@/components/ui/page-shell'
import { Shield } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/hospital-admin-dashboard')({
  component: HospitalAdminDashboard,
})

function HospitalAdminDashboard() {
  return (
    <PageShell 
      icon={Shield}
      title="VICAR SPECIALIST HOSPITAL - Admin"
      eyebrow="OWNER DASHBOARD"
      description="Owner: vicarclinic@gmail.com | ID: efbdcd21-ff60-4364-ac4f-2a38b2e49ada"
    >
      <div className="glass-panel p-6 rounded-2xl">
        <h2 className="text-xl font-bold">Welcome, VICAR Owner</h2>
        <p className="mt-2 text-sm text-muted-foreground">This hospital owner is locked and cannot be changed.</p>
        <div className="mt-6 space-y-2">
          <div className="p-3 bg-primary/10 rounded-lg">vicarclinic@gmail.com - hospital_admin (OWNER) ✅</div>
          <div className="p-3 bg-muted rounded-lg">faithojoameh@icloud.com - nhis_front_desk (STAFF)</div>
          <div className="p-3 bg-muted rounded-lg">ochilivalentine@gmail.com - doctor (STAFF)</div>
        </div>
      </div>
    </PageShell>
  )
}
