import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-kitchen')({
  component: HospitalKitchen,
})
function HospitalKitchen() {
  return <div className="p-6"><h1 className="text-2xl font-bold">Kitchen Diet - OPEN</h1><p>No more 404 - Module Active</p></div>
}
