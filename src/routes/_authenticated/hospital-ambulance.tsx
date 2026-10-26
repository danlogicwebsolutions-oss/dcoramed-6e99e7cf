import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-ambulance')({
  component: HospitalAmbulance,
})
function HospitalAmbulance() {
  return <div className="p-6"><h1 className="text-2xl font-bold">Ambulance GPS - OPEN</h1><p>No more 404 - Module Active</p></div>
}
