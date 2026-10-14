import { createFileRoute } from "@tanstack/react-router"
import { BookOpen, Stethoscope, BedDouble, MessageSquare, CalendarDays } from "lucide-react"

export const Route = createFileRoute("/guide")({
  head: () => ({ meta: [
    { title: "D-Coramed User Guide — Care Workflows" },
    { name: "description", content: "D-Coramed guides for clinical care, admissions, messages and appointments." },
    { property: "og:title", content: "D-Coramed User Guide — Care Workflows" },
    { property: "og:description", content: "Clinical care, admissions, messages and appointment workflows." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: UserGuidePage,
})

function UserGuidePage() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <BookOpen className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold">DCoraMed User Guide</h1>
      </div>

      <div className="grid gap-6">
        <div className="border rounded-lg p-5">
          <h2 className="flex items-center gap-2 font-semibold text-lg"><Stethoscope className="w-5 h-5"/> Doctor Workstation</h2>
          <p className="text-muted-foreground mt-2">Go to Doctor Workstation → Select Patient → View vitals, write diagnosis, prescribe drugs, order labs.</p>
        </div>

        <div className="border rounded-lg p-5">
          <h2 className="flex items-center gap-2 font-semibold text-lg"><BedDouble className="w-5 h-5"/> Admissions & Wards</h2>
          <p className="text-muted-foreground mt-2">Admit patients, assign bed, transfer between wards, discharge. Use for inpatient management.</p>
        </div>

        <div className="border rounded-lg p-5">
          <h2 className="flex items-center gap-2 font-semibold text-lg"><MessageSquare className="w-5 h-5"/> Messages</h2>
          <p className="text-muted-foreground mt-2">Chat with patients, nurses, and doctors. Real-time updates.</p>
        </div>

        <div className="border rounded-lg p-5">
          <h2 className="flex items-center gap-2 font-semibold text-lg"><CalendarDays className="w-5 h-5"/> Availability & Schedule</h2>
          <p className="text-muted-foreground mt-2">Set your working hours, days off, and manage appointments.</p>
        </div>
      </div>

      <div className="bg-muted p-4 rounded-lg">
        <p className="text-sm">Need more help? Contact admin or check Audit Trail for your activities.</p>
      </div>
    </div>
  )
}
