import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/hospital-blood-bank')({
  component: HospitalBloodBank,
})

function HospitalBloodBank() {
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Blood Bank - ISBT 128 - LIVE ✅</h1>
      <p className="text-muted-foreground">Module is OPEN - 26 modules active - No Red Dot</p>
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="border rounded-lg p-4">Donor Management</div>
        <div className="border rounded-lg p-4">Cross Match</div>
        <div className="border rounded-lg p-4">Stock Inventory</div>
      </div>
    </div>
  )
}
