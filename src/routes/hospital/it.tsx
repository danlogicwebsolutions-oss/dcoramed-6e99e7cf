import { createFileRoute } from '@tanstack/react-router'
function ITPlaceholder(){return <div>Redirecting to IT...</div>}
export const Route = createFileRoute('/hospital/it')({component: ITPlaceholder})
