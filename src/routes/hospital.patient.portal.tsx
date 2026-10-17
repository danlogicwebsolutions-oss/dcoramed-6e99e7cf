import { pageMeta } from "@/lib/page-meta";
import { createFileRoute, redirect } from '@tanstack/react-router'
export const Route = createFileRoute('/hospital/patient/portal')({
  head: () => pageMeta("Hospital Patient Record", "View your D-Coramed hospital encounters, prescriptions, vitals and invoices."),
  beforeLoad: () => { throw redirect({ to: "/hospital-care", replace: true }); },
})
