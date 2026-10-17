import { pageMeta } from "@/lib/page-meta";
import { createFileRoute } from '@tanstack/react-router'
import Wallet from '@/pages/hospital-admin/Wallet'
export const Route = createFileRoute('/hospital-admin/wallet')({
  head: () => pageMeta("Hospital Wallet Administration", "Read-only D-Coramed hospital wallet balances and transaction overview."), component: Wallet })
