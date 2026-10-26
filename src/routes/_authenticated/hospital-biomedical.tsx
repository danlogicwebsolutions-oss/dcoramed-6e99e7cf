import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/hospital-biomedical')({
  component: HospitalBiomedical,
})
function HospitalBiomedical() {
  return <div className="p-6"><h1 className="text-2xl font-bold">Biomedical Calib - OPEN</h1><p>No more 404 - Module Active</p></div>
}
