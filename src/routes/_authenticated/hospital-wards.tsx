import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-wards')({
  component: () => <div className="p-6"><h1 className="text-2xl font-bold">Wards 87 Beds - OPEN</h1></div>
})
