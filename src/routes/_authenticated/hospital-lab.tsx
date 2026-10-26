import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-lab')({
  component: () => <div className="p-6"><h1 className="text-2xl font-bold">Laboratory - OPEN</h1></div>
})
