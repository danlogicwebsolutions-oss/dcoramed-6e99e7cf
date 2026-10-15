import { createFileRoute } from '@tanstack/react-router'
import { ITDashboard } from '@/components/hospital/it/ITDashboard'
export const Route = createFileRoute('/hospital/it')({component: ITDashboard})
