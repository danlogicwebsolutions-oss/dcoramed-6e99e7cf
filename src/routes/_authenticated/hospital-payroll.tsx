import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-payroll')({
  component: HospitalPayroll,
})
function HospitalPayroll() {
  return <div className="p-6"><h1 className="text-2xl font-bold">Payroll PAYE - OPEN</h1><p>No more 404 - Module Active</p></div>
}
