import { createFileRoute } from '@tanstack/react-router'
import { PageShell } from '@/components/ui/page-shell'
import { ClipboardCheck } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/hospital-nhis-dashboard')({
  component: NHISDashboard,
})

function NHISDashboard() {
  return (
    <PageShell 
      icon={ClipboardCheck}
      title="NHIS Front Desk"
      eyebrow="STAFF - VICAR SPECIALIST HOSPITAL"
      description="Staff: Faith Ojo Ameh - Working under VICAR Owner vicarclinic@gmail.com"
    >
      <div className="glass-panel p-6 rounded-2xl">
        <h2 className="text-xl font-bold">NHIS Desk Dashboard</h2>
        <p>Hospital: VICAR SPECIALIST HOSPITAL</p>
        <p>Role: nhis_front_desk</p>
      </div>
    </PageShell>
  )
}
