import { createFileRoute } from '@tanstack/react-router'
import { StaffChatSidebar } from '@/components/hospital/staff-chat'
export const Route = createFileRoute('/staff/chat')({ component: StaffChatSidebar })
