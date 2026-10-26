import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-surgical-ot')({
  component: () => <div className="p-6"><h1 className="text-2xl font-bold">Surgical OT - OPEN</h1></div>
})
