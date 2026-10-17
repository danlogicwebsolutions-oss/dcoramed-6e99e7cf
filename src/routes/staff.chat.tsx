import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from '@tanstack/react-router'
import { StaffChatSidebar } from '@/components/hospital/staff-chat'
export const Route = createFileRoute('/staff/chat')({
  head: () => pageMeta("Hospital Staff Messages", "D-Coramed hospital staff conversations."), component: StaffChatSidebar })
