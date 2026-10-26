import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-blood-bank')({
  component: () => <div className="p-6"><h1 className="text-2xl font-bold">Blood Bank ISBT 128 - OPEN</h1><p>No more 404</p></div>
})
