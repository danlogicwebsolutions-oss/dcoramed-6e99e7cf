import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-wholesale')({
  component: HospitalWholesale,
})
function HospitalWholesale() {
  return <div className="p-6"><h1 className="text-2xl font-bold">Wholesale Emzor - OPEN</h1><p>No more 404 - Module Active</p></div>
}
